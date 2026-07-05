export interface WeatherCoord {
  lon: number;
  lat: number;
}

export interface WeatherCondition {
  id: number;
  main: string;        // e.g. "Clouds", "Rain", "Clear"
  description: string; // e.g. "overcast clouds"
  icon: string;        // e.g. "04d" — used to build icon URL
}

export interface WeatherMain {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
}

export interface WeatherWind {
  speed: number;
  deg: number;
}

export interface WeatherSys {
  country: string;
  sunrise: number; // Unix timestamp
  sunset: number;  // Unix timestamp
}

export interface CurrentWeather {
  coord: WeatherCoord;
  weather: WeatherCondition[];  // array — always grab index [0]
  main: WeatherMain;
  wind: WeatherWind;
  sys: WeatherSys;
  name: string;    // city name
  dt: number;      // Unix timestamp of data calculation
  timezone: number;
}