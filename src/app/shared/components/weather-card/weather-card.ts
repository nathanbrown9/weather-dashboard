import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrentWeather } from '../../../core/models/weather.model';
import { TempUnitPipe } from '../../pipes/temp-unit.pipe';

@Component({
  selector: 'app-weather-card',
  standalone: true,
  imports: [CommonModule, TempUnitPipe],
  templateUrl: './weather-card.html',
  styleUrl: './weather-card.css'
})
export class WeatherCardComponent {

  // ─── Inputs ─────────────────────────────────────────────────────────────
  weather = input.required<CurrentWeather>();
  displayTemp = input.required<number>();
  feelsLike = input.required<number>();
  iconUrl = input.required<string>();
  unit = input.required<'F' | 'C'>();

  // ─── Computed ───────────────────────────────────────────────────────────
  sunriseTime = computed(() => {
    return this.formatUnixTime(this.weather().sys.sunrise);
  });

  sunsetTime = computed(() => {
    return this.formatUnixTime(this.weather().sys.sunset);
  });

  weatherDescription = computed(() => {
    const desc = this.weather().weather[0].description;
    return desc.replace(/\b\w/g, l => l.toUpperCase());
  });

  // ─── Helpers ────────────────────────────────────────────────────────────
  private formatUnixTime(unix: number): string {
    const date = new Date(unix * 1000);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }
}