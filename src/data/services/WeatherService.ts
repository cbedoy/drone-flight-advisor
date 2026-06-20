import axios from 'axios';
import { WeatherData } from '../../domain/model/Weather';

const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5';

function getApiKey(): string {
  return process.env.REACT_APP_OPENWEATHER_API_KEY || '';
}

export class WeatherService {
  async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    const apiKey = getApiKey();
    if (!apiKey) {
      return this.getMockWeather();
    }

    try {
      const { data } = await axios.get(`${OPENWEATHER_BASE}/weather`, {
        params: {
          lat,
          lon,
          appid: apiKey,
          units: 'metric',
          lang: 'en',
        },
      });

      return {
        windSpeed: data.wind?.speed ?? 0,
        windGust: data.wind?.gust ?? data.wind?.speed ?? 0,
        rainProbability: data.rain ? (data.rain['1h'] ?? 0) * 100 : 0,
        visibility: data.visibility ?? 10000,
        cloudiness: data.clouds?.all ?? 0,
        temperature: data.main?.temp ?? 20,
        condition: data.weather?.[0]?.description ?? 'clear',
        icon: data.weather?.[0]?.icon ?? '01d',
      };
    } catch (error: any) {
      if (error.response?.status === 401) {
        return this.getMockWeather();
      }
      throw new Error('Failed to fetch weather data: ' + (error.message || 'unknown'));
    }
  }

  private getMockWeather(): WeatherData {
    return {
      windSpeed: 5.2,
      windGust: 8.1,
      rainProbability: 10,
      visibility: 15000,
      cloudiness: 30,
      temperature: 22,
      condition: 'few clouds',
      icon: '02d',
    };
  }
}

export const weatherService = new WeatherService();
