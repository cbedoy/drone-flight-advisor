export interface WeatherData {
  windSpeed: number;
  windGust: number;
  rainProbability: number;
  visibility: number;
  cloudiness: number;
  temperature: number;
  condition: string;
  icon: string;
}

export interface WeatherError {
  message: string;
  code: string;
}
