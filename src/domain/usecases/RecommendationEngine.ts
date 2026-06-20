import { Coordinates } from '../model/Location';
import { WeatherData } from '../model/Weather';
import { PointOfInterest } from '../model/PointOfInterest';
import { AirspaceRestriction } from '../model/AirspaceRestriction';
import {
  Recommendation,
  ActivityRecommendation,
} from '../model/Recommendation';
import { WindUseCase } from './WindUseCase';
import { AirspaceUseCase } from './AirspaceUseCase';
import { LightUseCase } from './LightUseCase';
import { VisibilityUseCase } from './VisibilityUseCase';

export class RecommendationEngine {
  private windUseCase = new WindUseCase();
  private airspaceUseCase = new AirspaceUseCase();
  private lightUseCase = new LightUseCase();
  private visibilityUseCase = new VisibilityUseCase();

  evaluate(
    location: Coordinates,
    weather: WeatherData,
    pois: PointOfInterest[],
    restrictions: AirspaceRestriction[]
  ): Recommendation {
    const windFactor = this.windUseCase.evaluate(weather.windSpeed, weather.windGust);
    const airspaceFactor = this.airspaceUseCase.evaluate(restrictions);
    const goldenHour = this.lightUseCase.calculateGoldenHours(location);
    const lightFactor = this.lightUseCase.evaluate(goldenHour);
    const visibilityFactor = this.visibilityUseCase.evaluate(weather);

    const factors = [windFactor, airspaceFactor, lightFactor, visibilityFactor];
    const hasBadAirspace = airspaceFactor.status === 'bad';
    const hasBadWind = windFactor.status === 'bad';
    const hasBadVisibility = visibilityFactor.status === 'bad';

    let overallScore = 0;
    let totalWeight = 0;
    for (const f of factors) {
      overallScore += f.score * f.weight;
      totalWeight += f.weight;
    }
    overallScore = Math.round(overallScore / totalWeight);

    let activity: ActivityRecommendation;
    let mainReasonKey: string;
    let mainReasonParams: Record<string, string | number> | undefined;

    if (hasBadAirspace) {
      activity = 'not_recommended';
      mainReasonKey = `factors.airspace.${airspaceFactor.detailKey}`;
      mainReasonParams = airspaceFactor.detailParams;
    } else if (hasBadWind && hasBadVisibility) {
      activity = 'not_recommended';
      mainReasonKey = 'wind_and_visibility_bad';
    } else if (hasBadWind) {
      activity = 'photography_only';
      mainReasonKey = `factors.wind.${windFactor.detailKey}`;
      mainReasonParams = windFactor.detailParams;
    } else if (hasBadVisibility) {
      activity = 'video_only';
      mainReasonKey = `factors.visibility.${visibilityFactor.detailKey}`;
      mainReasonParams = visibilityFactor.detailParams;
    } else if (overallScore >= 75) {
      activity = 'fly_drone';
      mainReasonKey = 'conditions_favorable';
    } else if (overallScore >= 50) {
      activity = 'fly_drone';
      mainReasonKey = 'conditions_acceptable';
    } else {
      activity = 'not_recommended';
      mainReasonKey = 'multiple_factors_suboptimal';
    }

    const bestTimeWindow = this.lightUseCase.getBestTimeWindow(location);

    return {
      overallScore,
      activity,
      mainReason: '',
      mainReasonKey,
      mainReasonParams,
      factors,
      bestTimeWindow,
      nearbyPOIs: pois.length,
      restrictions: restrictions.length,
      weatherSummary: '',
      weatherSummaryKey: 'recommendation.weatherSummary',
      weatherSummaryParams: {
        temp: weather.temperature.toFixed(0),
        condition: weather.condition,
        wind: weather.windSpeed.toFixed(1),
        clouds: weather.cloudiness.toFixed(0),
      },
    };
  }
}
