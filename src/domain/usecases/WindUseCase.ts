import { RecommendationFactor } from '../model/Recommendation';

export class WindUseCase {
  evaluate(windSpeed: number, windGust: number): RecommendationFactor {
    const safeLimit = 8;
    const gustLimit = 12;
    const kmh = (windSpeed * 3.6).toFixed(1);

    if (windSpeed <= 5) {
      return {
        name: 'Wind Speed',
        score: 100,
        weight: 0.35,
        details: '',
        status: 'good',
        factorKey: 'wind',
        detailKey: 'good',
        detailParams: { speed: windSpeed.toFixed(1), kmh, gust: windGust.toFixed(1) },
      };
    }

    if (windSpeed <= safeLimit && windGust <= gustLimit) {
      const score = Math.round(100 - ((windSpeed - 5) / (safeLimit - 5)) * 40);
      return {
        name: 'Wind Speed',
        score,
        weight: 0.35,
        details: '',
        status: 'warning',
        factorKey: 'wind',
        detailKey: 'warning',
        detailParams: { speed: windSpeed.toFixed(1), kmh, gust: windGust.toFixed(1) },
      };
    }

    return {
      name: 'Wind Speed',
      score: Math.max(0, 30 - (windSpeed - safeLimit) * 5),
      weight: 0.35,
      details: '',
      status: 'bad',
      factorKey: 'wind',
      detailKey: 'bad',
      detailParams: { speed: windSpeed.toFixed(1), kmh, gust: windGust.toFixed(1) },
    };
  }
}
