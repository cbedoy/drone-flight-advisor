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
    let mainReason: string;

    if (hasBadAirspace) {
      activity = 'not_recommended';
      mainReason = airspaceFactor.details;
    } else if (hasBadWind && hasBadVisibility) {
      activity = 'not_recommended';
      mainReason = `${windFactor.details}. ${visibilityFactor.details}`;
    } else if (hasBadWind) {
      activity = 'photography_only';
      mainReason = windFactor.details;
    } else if (hasBadVisibility) {
      activity = 'video_only';
      mainReason = visibilityFactor.details;
    } else if (overallScore >= 75) {
      activity = 'fly_drone';
      mainReason = 'Conditions are favorable for drone flight';
    } else if (overallScore >= 50) {
      activity = 'fly_drone';
      mainReason = 'Conditions are acceptable for drone flight with caution';
    } else {
      activity = 'not_recommended';
      mainReason = 'Multiple factors are suboptimal';
    }

    const bestTimeWindow = this.lightUseCase.getBestTimeWindow(location);

    const weatherSummary = `${weather.temperature}°C, ${weather.condition}, wind ${weather.windSpeed} m/s, ${weather.cloudiness}% clouds`;

    return {
      overallScore,
      activity,
      mainReason,
      factors,
      bestTimeWindow,
      nearbyPOIs: pois.length,
      restrictions: restrictions.length,
      weatherSummary,
    };
  }
}
