import { WeatherCondition, WeatherMain, WeatherWind } from './weather.model';

export interface ForecastItem {
  dt: number;               // Unix timestamp
  main: WeatherMain;
  weather: WeatherCondition[];
  wind: WeatherWind;
  dt_txt: string;           // e.g. "2024-01-15 12:00:00"
  pop: number;              // probability of precipitation (0 to 1)
}

export interface ForecastCity {
  name: string;
  country: string;
  sunrise: number;
  sunset: number;
  timezone: number;
}

export interface ForecastResponse {
  list: ForecastItem[];     // 40 items — every 3hrs for 5 days
  city: ForecastCity;
}

//The forecast format
export interface DailyForecast {
  date: string;             // e.g. "Monday"
  temp_min: number;
  temp_max: number;
  condition: WeatherCondition;
  pop: number;              // highest precipitation chance of the day
}