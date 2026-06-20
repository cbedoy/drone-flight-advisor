export type ActivityRecommendation =
  | 'fly_drone'
  | 'photography_only'
  | 'video_only'
  | 'not_recommended';

export type FactorStatus = 'good' | 'warning' | 'bad';

export type FactorKey =
  | 'wind'
  | 'airspace'
  | 'visibility'
  | 'light';

export type WindDetailKey = 'good' | 'warning' | 'bad';
export type AirspaceDetailKey = 'none' | 'critical' | 'high' | 'warning';
export type VisibilityDetailKey = 'rainHigh' | 'overcast' | 'lowVis' | 'rainModerate' | 'acceptable' | 'good';
export type LightDetailKey = 'inGolden' | 'inBlue' | 'nextGolden' | 'far';

export interface RecommendationFactor {
  name: string;
  score: number;
  weight: number;
  details: string;
  status: FactorStatus;
  factorKey: FactorKey;
  detailKey?: string;
  detailParams?: Record<string, string | number>;
}

export interface Recommendation {
  overallScore: number;
  activity: ActivityRecommendation;
  mainReason: string;
  mainReasonKey: string;
  mainReasonParams?: Record<string, string | number>;
  factors: RecommendationFactor[];
  bestTimeWindow: {
    type: 'golden_hour_morning' | 'golden_hour_evening' | 'blue_hour_morning' | 'blue_hour_evening';
    start: Date;
    end: Date;
  } | null;
  nearbyPOIs: number;
  restrictions: number;
  weatherSummary: string;
  weatherSummaryKey?: string;
  weatherSummaryParams?: Record<string, string | number>;
}
