import { RecommendationFactor } from '../model/Recommendation';

export class WindUseCase {
  evaluate(windSpeed: number, windGust: number): RecommendationFactor {
    const safeLimit = 8; // m/s (~29 km/h)
    const gustLimit = 12;

    if (windSpeed <= 5) {
      return {
        name: 'Wind Speed',
        score: 100,
        weight: 0.35,
        details: `Wind: ${windSpeed} m/s (${(windSpeed * 3.6).toFixed(1)} km/h)`,
        status: 'good',
      };
    }

    if (windSpeed <= safeLimit && windGust <= gustLimit) {
      const score = Math.round(100 - ((windSpeed - 5) / (safeLimit - 5)) * 40);
      return {
        name: 'Wind Speed',
        score,
        weight: 0.35,
        details: `Wind: ${windSpeed} m/s (${(windSpeed * 3.6).toFixed(1)} km/h), gust: ${windGust} m/s`,
        status: 'warning',
      };
    }

    return {
      name: 'Wind Speed',
      score: Math.max(0, 30 - (windSpeed - safeLimit) * 5),
      weight: 0.35,
      details: `Wind of ${windSpeed} m/s (${(windSpeed * 3.6).toFixed(1)} km/h) exceeds safe limit`,
      status: 'bad',
    };
  }
}
