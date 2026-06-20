export type ActivityRecommendation =
  | 'fly_drone'
  | 'photography_only'
  | 'video_only'
  | 'not_recommended';

export interface RecommendationFactor {
  name: string;
  score: number;
  weight: number;
  details: string;
  status: 'good' | 'warning' | 'bad';
}

export interface Recommendation {
  overallScore: number;
  activity: ActivityRecommendation;
  mainReason: string;
  factors: RecommendationFactor[];
  bestTimeWindow: {
    type: 'golden_hour_morning' | 'golden_hour_evening' | 'blue_hour_morning' | 'blue_hour_evening';
    start: Date;
    end: Date;
  } | null;
  nearbyPOIs: number;
  restrictions: number;
  weatherSummary: string;
}
