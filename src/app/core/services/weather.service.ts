import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { CurrentWeather } from '../models/weather.model';
import { ForecastResponse, DailyForecast, ForecastItem } from '../models/forecast.model';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private http = inject(HttpClient);
  private apiKey = environment.weatherApiKey;
  private apiBase = environment.weatherApiBase;

  // ─── Signals (writable reactive state) ────────────────────────────────────

  // The city the user is currently viewing
  currentCity = signal<string>('Atlanta');

  // Temperature unit toggle
  unit = signal<'F' | 'C'>('C');

  // Raw API response for current weather (null until first fetch)
  currentWeather = signal<CurrentWeather | null>(null);

  // Raw API response for forecast (null until first fetch)
  forecastData = signal<DailyForecast[]>([]);

  // Loading and error states
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // ─── Computed Signals (derived state, auto-updates) ───────────────────────

  // Converts temperature based on the current unit signal
  // Whenever unit() or currentWeather() changes, this auto-recalculates
  // displayTemp = computed(() => {
  //   const weather = this.currentWeather();
  //   if (!weather) return null;
  //   return this.convertTemp(weather.main.temp);
  // });

  // feelsLikeTemp = computed(() => {
  //   const weather = this.currentWeather();
  //   if (!weather) return null;
  //   return this.convertTemp(weather.main.feels_like);
  // });

  // Builds the full icon URL from the icon code in the API response
  // e.g. icon code "04d" → full URL to cloud icon image
  weatherIconUrl = computed(() => {
    const weather = this.currentWeather();
    if (!weather) return null;
    const icon = weather.weather[0].icon;
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  });

  // ─── Public Methods ────────────────────────────────────────────────────────

  // Main search method — called when user searches a city
  async searchCity(city: string): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.currentCity.set(city);

    try {
      await Promise.all([this.fetchCurrentWeather(city), this.fetchForecast(city)]);
    } catch (error: any) {
      // Give specific messages based on error type
      if (error.message === 'CITY_NOT_FOUND') {
        this.errorMessage.set(`"${city}" wasn't found. Check the spelling and try again.`);
      } else if (error.message === 'NETWORK_ERROR') {
        this.errorMessage.set('Network error. Please check your connection.');
      } else if (error.message === 'API_LIMIT') {
        this.errorMessage.set('API limit reached. Please wait a moment and try again.');
      } else {
        this.errorMessage.set('Something went wrong. Please try again.');
      }

      // Clear stale weather data so the UI doesn't show old city data
      // with a new city name in the search
      this.currentWeather.set(null);
      this.forecastData.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  // Toggles between Fahrenheit and Celsius
  // Because displayTemp is a computed signal, it auto-updates everywhere
  toggleUnit(): void {
    this.unit.update((current) => (current === 'F' ? 'C' : 'F'));
  }

  // ─── Private Methods ───────────────────────────────────────────────────────

  private async fetchCurrentWeather(city: string): Promise<void> {
    try {
      const url = `${this.apiBase}/weather?q=${city}&appid=${this.apiKey}&units=metric`;
      const response = await fetch(url);

      if (response.status === 404) throw new Error('CITY_NOT_FOUND');
      if (response.status === 429) throw new Error('API_LIMIT');
      if (!response.ok) throw new Error('UNKNOWN');

      const weather: CurrentWeather = await response.json();
      this.currentWeather.set(weather);
    } catch (error: any) {
      if (['CITY_NOT_FOUND', 'API_LIMIT'].includes(error.message)) {
        throw error;
      }
      throw new Error('NETWORK_ERROR');
    }
  }

  private async fetchForecast(city: string): Promise<void> {
    try {
      const url = `${this.apiBase}/forecast?q=${city}&appid=${this.apiKey}&units=metric`;
      const response = await fetch(url);

      if (response.status === 404) throw new Error('CITY_NOT_FOUND');
      if (response.status === 429) throw new Error('API_LIMIT');
      if (!response.ok) throw new Error('UNKNOWN');

      const forecast: ForecastResponse = await response.json();
      const daily = this.transformForecast(forecast);
      this.forecastData.set(daily);
    } catch (error: any) {
      if (['CITY_NOT_FOUND', 'API_LIMIT'].includes(error.message)) {
        throw error;
      }
      throw new Error('NETWORK_ERROR');
    }
  }

  // Collapses 40 three-hour entries → 5 daily summaries
  private transformForecast(forecast: ForecastResponse): DailyForecast[] {
    const dayMap = new Map<string, ForecastItem[]>();

    // Group each forecast entry by its date string (e.g. "2024-01-15")
    forecast.list.forEach((item) => {
      const date = item.dt_txt.split(' ')[0]; // grab just the date portion
      if (!dayMap.has(date)) {
        dayMap.set(date, []);
      }
      dayMap.get(date)!.push(item);
    });

    // For each day, calculate min/max temp and most common condition
    const dailyForecasts: DailyForecast[] = [];

    dayMap.forEach((items, date) => {
      const temps = items.map((i) => i.main.temp);
      const pops = items.map((i) => i.pop);

      // Use the noon entry for the condition if available, otherwise first entry
      const noonEntry = items.find((i) => i.dt_txt.includes('12:00:00')) ?? items[0];

      dailyForecasts.push({
        date: this.formatDate(date),
        temp_min: Math.round(Math.min(...temps)),
        temp_max: Math.round(Math.max(...temps)),
        condition: noonEntry.weather[0],
        pop: Math.max(...pops),
      });
    });

    // Skip today (index 0) and take the next 5 days
    return dailyForecasts.slice(1, 6);
  }

  // ─── Utility Helpers ───────────────────────────────────────────────────────

  convertTemp(celsius: number): number {
    if (this.unit() === 'F') {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return Math.round(celsius);
  }

  private formatDate(dateStr: string): string {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }
}
