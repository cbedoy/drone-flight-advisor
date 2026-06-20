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
        details: '',
        status: 'bad',
        factorKey: 'visibility',
        detailKey: 'rainHigh',
        detailParams: { prob: weather.rainProbability.toFixed(0) },
      };
    }

    if (weather.cloudiness > 80) {
      return {
        name: 'Visibility & Rain',
        score: 30,
        weight: 0.20,
        details: '',
        status: 'bad',
        factorKey: 'visibility',
        detailKey: 'overcast',
        detailParams: { clouds: weather.cloudiness.toFixed(0) },
      };
    }

    if (visibilityKm < 3) {
      return {
        name: 'Visibility & Rain',
        score: 15,
        weight: 0.20,
        details: '',
        status: 'bad',
        factorKey: 'visibility',
        detailKey: 'lowVis',
        detailParams: { km: visibilityKm.toFixed(1) },
      };
    }

    if (weather.rainProbability > 30) {
      return {
        name: 'Visibility & Rain',
        score: 60,
        weight: 0.20,
        details: '',
        status: 'warning',
        factorKey: 'visibility',
        detailKey: 'rainModerate',
        detailParams: { prob: weather.rainProbability.toFixed(0) },
      };
    }

    if (visibilityKm < 8) {
      return {
        name: 'Visibility & Rain',
        score: 70,
        weight: 0.20,
        details: '',
        status: 'warning',
        factorKey: 'visibility',
        detailKey: 'acceptable',
        detailParams: { km: visibilityKm.toFixed(1) },
      };
    }

    return {
      name: 'Visibility & Rain',
      score: 100,
      weight: 0.20,
      details: '',
      status: 'good',
      factorKey: 'visibility',
      detailKey: 'good',
      detailParams: { km: visibilityKm.toFixed(1), clouds: weather.cloudiness.toFixed(0) },
    };
  }
}
