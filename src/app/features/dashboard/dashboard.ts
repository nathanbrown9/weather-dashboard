import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherService } from '../../core/services/weather.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ThemeService } from '../../core/services/theme.service';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar';
import { WeatherCardComponent } from '../../shared/components/weather-card/weather-card';
import { ForecastCardComponent } from '../../shared/components/forecast-card/forecast-card';
import { ForecastChartComponent } from '../../shared/components/forecast-chart/forecast-chart';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SearchBarComponent,
    WeatherCardComponent,
    ForecastCardComponent,
    ForecastChartComponent,
    SkeletonComponent  
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {

  // ─── Service Injection ──────────────────────────────────────────────────
  weatherService = inject(WeatherService);
  favoritesService = inject(FavoritesService);
  themeService = inject(ThemeService);

  // ─── Signal References ──────────────────────────────────────────────────
  currentWeather = this.weatherService.currentWeather;
  forecastData = this.weatherService.forecastData;
  isLoading = this.weatherService.isLoading;
  errorMessage = this.weatherService.errorMessage;
  // displayTemp = this.weatherService.displayTemp;
  // feelsLikeTemp = this.weatherService.feelsLikeTemp;
  weatherIconUrl = this.weatherService.weatherIconUrl;
  unit = this.weatherService.unit;
  favorites = this.favoritesService.favorites;
  isDarkMode = this.themeService.isDarkMode;

  // ─── Lifecycle ──────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.weatherService.searchCity('Atlanta');
  }

  // ─── Event Handlers ─────────────────────────────────────────────────────

  onCitySearch(city: string): void {
    this.weatherService.searchCity(city);
  }

  onToggleUnit(): void {
    this.weatherService.toggleUnit();
  }

  onToggleDarkMode(): void {
    this.themeService.toggleDarkMode();
  }

  onDismissError(): void {
  this.weatherService.errorMessage.set(null);
}

  onToggleFavorite(): void {
    const weather = this.currentWeather();
    if (weather) {
      this.favoritesService.toggleFavorite(weather.name);
    }
  }

  onFavoriteClick(city: string): void {
    this.weatherService.searchCity(city);
  }

  onRemoveFavorite(city: string, event: MouseEvent): void {
    event.stopPropagation();
    this.favoritesService.removeFavorite(city);
  }

  isCurrentCityFavorite(): boolean {
    const weather = this.currentWeather();
    if (!weather) return false;
    return this.favoritesService.isFavorite(weather.name);
  }
}