export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UserLocation {
  coords: Coordinates;
  accuracy: number;
  timestamp: number;
}
