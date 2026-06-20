export interface AirspaceRestriction {
  name: string;
  type: AirspaceType;
  lat: number;
  lng: number;
  radiusKm: number;
  severity: RestrictionSeverity;
}

export enum AirspaceType {
  Airport = 'airport',
  Military = 'military',
  Controlled = 'controlled',
  NationalPark = 'national_park',
  Heliport = 'heliport',
}

export enum RestrictionSeverity {
  Critical = 'critical',
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}
