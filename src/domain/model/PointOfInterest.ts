export interface PointOfInterest {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: POIType;
  distance: number;
  tags: Record<string, string>;
}

export enum POIType {
  Viewpoint = 'viewpoint',
  WaterBody = 'water_body',
  Park = 'park',
  Architecture = 'architecture',
  UrbanArea = 'urban_area',
  NatureReserve = 'nature_reserve',
}
