import { WeatherData } from '../model/Weather';
import { RecommendationFactor } from '../model/Recommendation';

export class VisibilityUseCase {
  evaluate(weather: WeatherData): RecommendationFactor {
    const visibilityKm = weather.visibility / 1000;

    if (weather.rainProbability > 60) {
      return {
        name: 'Visibility & Rain',
        score: 20,
        weight: 0.20,
        details: `Rain probability ${weather.rainProbability}% — high risk of equipment damage`,
        status: 'bad',
      };
    }

    if (weather.cloudiness > 80) {
      return {
        name: 'Visibility & Rain',
        score: 30,
        weight: 0.20,
        details: `Overcast (${weather.cloudiness}% clouds) — poor lighting and visibility`,
        status: 'bad',
      };
    }

    if (visibilityKm < 3) {
      return {
        name: 'Visibility & Rain',
        score: 15,
        weight: 0.20,
        details: `Visibility ${visibilityKm.toFixed(1)} km — unsafe for flight`,
        status: 'bad',
      };
    }

    if (weather.rainProbability > 30) {
      return {
        name: 'Visibility & Rain',
        score: 60,
        weight: 0.20,
        details: `Rain probability ${weather.rainProbability}% — moderate risk`,
        status: 'warning',
      };
    }

    if (visibilityKm < 8) {
      return {
        name: 'Visibility & Rain',
        score: 70,
        weight: 0.20,
        details: `Visibility ${visibilityKm.toFixed(1)} km — acceptable`,
        status: 'warning',
      };
    }

    return {
      name: 'Visibility & Rain',
      score: 100,
      weight: 0.20,
      details: `Visibility ${visibilityKm.toFixed(1)} km, ${weather.cloudiness}% clouds`,
      status: 'good',
    };
  }
}
