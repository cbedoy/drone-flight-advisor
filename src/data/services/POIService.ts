import axios from 'axios';
import { Coordinates } from '../../domain/model/Location';
import { PointOfInterest, POIType } from '../../domain/model/PointOfInterest';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

export class POIService {
  async getNearbyPOIs(center: Coordinates, radiusKm: number): Promise<PointOfInterest[]> {
    const radiusMeters = radiusKm * 1000;

    const query = `
      [out:json][timeout:25];
      (
        node["tourism"="viewpoint"](around:${radiusMeters},${center.lat},${center.lng});
        node["natural"="water"](around:${radiusMeters},${center.lat},${center.lng});
        node["natural"="bay"](around:${radiusMeters},${center.lat},${center.lng});
        node["leisure"="park"](around:${radiusMeters},${center.lat},${center.lng});
        node["leisure"="nature_reserve"](around:${radiusMeters},${center.lat},${center.lng});
        node["building"~"cathedral|museum|castle|stadium|tower"](around:${radiusMeters},${center.lat},${center.lng});
        node["historic"~"castle|monument|ruins|fort"](around:${radiusMeters},${center.lat},${center.lng});
        node["amenity"="townhall"](around:${radiusMeters},${center.lat},${center.lng});
        way["leisure"="park"](around:${radiusMeters},${center.lat},${center.lng});
        way["natural"="water"](around:${radiusMeters},${center.lat},${center.lng});
        way["building"~"cathedral|museum|castle|stadium|tower"](around:${radiusMeters},${center.lat},${center.lng});
      );
      out center;
    `;

    try {
      const { data } = await axios.post(OVERPASS_URL, { data: query });

      if (!data?.elements) return [];

      return data.elements.map((el: any): PointOfInterest => {
        const lat = el.lat ?? el.center?.lat ?? center.lat;
        const lng = el.lon ?? el.center?.lon ?? center.lng;
        const dist = this.haversineDistance(center, { lat, lng });
        const type = this.inferPOIType(el);

        return {
          id: `${el.type}-${el.id}`,
          name: el.tags?.name ?? el.tags?.leisure ?? el.tags?.natural ?? el.tags?.building ?? type,
          lat,
          lng,
          type,
          distance: Math.round(dist * 100) / 100,
          tags: el.tags ?? {},
        };
      });
    } catch {
      return [];
    }
  }

  private inferPOIType(element: any): POIType {
    const t = element.tags ?? {};
    if (t.tourism === 'viewpoint') return POIType.Viewpoint;
    if (t.natural === 'water' || t.natural === 'bay') return POIType.WaterBody;
    if (t.leisure === 'park') return POIType.Park;
    if (t.leisure === 'nature_reserve') return POIType.NatureReserve;
    if (t.historic || t.building) return POIType.Architecture;
    return POIType.UrbanArea;
  }

  private haversineDistance(a: Coordinates, b: Coordinates): number {
    const R = 6371;
    const dLat = this.toRad(b.lat - a.lat);
    const dLon = this.toRad(b.lng - a.lng);
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const h =
      sinDLat * sinDLat +
      Math.cos(this.toRad(a.lat)) *
        Math.cos(this.toRad(b.lat)) *
        sinDLon *
        sinDLon;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  private toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }
}

export const poiService = new POIService();
