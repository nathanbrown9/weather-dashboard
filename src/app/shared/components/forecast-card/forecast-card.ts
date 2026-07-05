import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DailyForecast } from '../../../core/models/forecast.model';
import { TempUnitPipe } from '../../pipes/temp-unit.pipe';

@Component({
  selector: 'app-forecast-card',
  standalone: true,
  imports: [CommonModule, TempUnitPipe],
  templateUrl: './forecast-card.html',
  styleUrl: './forecast-card.css'
})
export class ForecastCardComponent {

  // ─── Inputs ─────────────────────────────────────────────────────────────
  forecast = input.required<DailyForecast>();
  unit = input.required<'F' | 'C'>();

  // ─── Computed ───────────────────────────────────────────────────────────
  iconUrl = computed(() => {
    const icon = this.forecast().condition.icon;
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  });

  precipChance = computed(() => {
    return Math.round(this.forecast().pop * 100) + '%';
  });

  conditionLabel = computed(() => {
    const desc = this.forecast().condition.description;
    return desc.replace(/\b\w/g, l => l.toUpperCase());
  });
}