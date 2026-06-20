import { Coordinates } from '../../domain/model/Location';

export class LocationService {
  getCurrentLocation(): Promise<Coordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error('Location permission denied. Using default location.'));
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error('Location unavailable. Using default location.'));
              break;
            case error.TIMEOUT:
              reject(new Error('Location request timed out. Using default location.'));
              break;
            default:
              reject(new Error('Unknown location error. Using default location.'));
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        }
      );
    });
  }

  async getFallbackLocation(): Promise<Coordinates> {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      if (data.latitude && data.longitude) {
        return { lat: data.latitude, lng: data.longitude };
      }
    } catch {
      // fallback to a default (Madrid)
    }
    return { lat: 40.4168, lng: -3.7038 };
  }

  haversineDistance(a: Coordinates, b: Coordinates): number {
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

export const locationService = new LocationService();
