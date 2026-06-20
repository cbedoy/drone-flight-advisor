import axios from 'axios';
import { Coordinates } from '../../domain/model/Location';
import {
  AirspaceRestriction,
  AirspaceType,
  RestrictionSeverity,
} from '../../domain/model/AirspaceRestriction';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

const AIRPORT_RADIUS_KM = 10;
const HELIPORT_RADIUS_KM = 3;
const MILITARY_RADIUS_KM = 8;

export class AirspaceService {
  async getRestrictions(center: Coordinates, radiusKm: number): Promise<AirspaceRestriction[]> {
    const radiusMeters = radiusKm * 1000;

    const query = `
      [out:json][timeout:25];
      (
        node["aeroway"="aerodrome"](around:${radiusMeters},${center.lat},${center.lng});
        node["aeroway"="heliport"](around:${radiusMeters},${center.lat},${center.lng});
        node["military"~"airfield|base|area"](around:${radiusMeters},${center.lat},${center.lng});
        node["boundary"="national_park"](around:${radiusMeters},${center.lat},${center.lng});
        node["landuse"="military"](around:${radiusMeters},${center.lat},${center.lng});
        node["aeroway"="airport"](around:${radiusMeters},${center.lat},${center.lng});
      );
      out center;
    `;

    try {
      const { data } = await axios.post(OVERPASS_URL, { data: query });

      if (!data?.elements) return [];

      return data.elements.map((el: any): AirspaceRestriction => {
        const lat = el.lat ?? el.center?.lat ?? center.lat;
        const lng = el.lon ?? el.center?.lon ?? center.lng;
        const type = this.inferAirspaceType(el);
        return {
          name: el.tags?.name ?? el.tags?.aeroway ?? el.tags?.military ?? type,
          type,
          lat,
          lng,
          radiusKm: this.getRestrictionRadius(type),
          severity: this.getSeverity(type),
        };
      });
    } catch {
      return [];
    }
  }

  private inferAirspaceType(element: any): AirspaceType {
    const t = element.tags ?? {};
    if (t.aeroway === 'aerodrome' || t.aeroway === 'airport') return AirspaceType.Airport;
    if (t.aeroway === 'heliport') return AirspaceType.Heliport;
    if (t.military || t.landuse === 'military') return AirspaceType.Military;
    if (t.boundary === 'national_park') return AirspaceType.NationalPark;
    return AirspaceType.Controlled;
  }

  private getRestrictionRadius(type: AirspaceType): number {
    switch (type) {
      case AirspaceType.Airport: return AIRPORT_RADIUS_KM;
      case AirspaceType.Heliport: return HELIPORT_RADIUS_KM;
      case AirspaceType.Military: return MILITARY_RADIUS_KM;
      default: return 3;
    }
  }

  private getSeverity(type: AirspaceType): RestrictionSeverity {
    switch (type) {
      case AirspaceType.Airport: return RestrictionSeverity.Critical;
      case AirspaceType.Military: return RestrictionSeverity.Critical;
      case AirspaceType.NationalPark: return RestrictionSeverity.High;
      case AirspaceType.Heliport: return RestrictionSeverity.Medium;
      default: return RestrictionSeverity.Medium;
    }
  }

  isInRestrictedZone(
    center: Coordinates,
    restrictions: AirspaceRestriction[]
  ): boolean {
    const R = 6371;
    for (const r of restrictions) {
      const dLat = this.toRad(r.lat - center.lat);
      const dLon = this.toRad(r.lng - center.lng);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(this.toRad(center.lat)) *
          Math.cos(this.toRad(r.lat)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const dist = 2 * R * Math.asin(Math.sqrt(a));
      if (dist < r.radiusKm) return true;
    }
    return false;
  }

  private toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }
}

export const airspaceService = new AirspaceService();
