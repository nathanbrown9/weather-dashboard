import {
  Component,
  input,
  effect,
  ElementRef,
  ViewChild,
  OnDestroy
} from '@angular/core';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { DailyForecast } from '../../../core/models/forecast.model';

// ─── Register Chart.js modules ──────────────────────────────────────────────
// Chart.js is tree-shakeable — you must register only what you use.
// If you forget to register a module, the chart silently fails to render.
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
);

@Component({
  selector: 'app-forecast-chart',
  standalone: true,
  templateUrl: './forecast-chart.html',
  styleUrl: './forecast-chart.css'
})
export class ForecastChartComponent implements OnDestroy {

  // ─── Inputs ─────────────────────────────────────────────────────────────
  forecast = input.required<DailyForecast[]>();
  unit = input.required<'F' | 'C'>();
  isDarkMode = input.required<boolean>();

  // ─── ViewChild ──────────────────────────────────────────────────────────
  // Gives us a direct reference to the <canvas> DOM element
  // { static: true } means Angular resolves this before change detection runs
  @ViewChild('chartCanvas', { static: true })
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart: Chart | null = null;

  constructor() {
    // ─── Effect ─────────────────────────────────────────────────────────
    // Rebuilds the chart whenever forecast, unit, or dark mode changes.
    // Because all three are input() signals, this effect tracks all of them
    // automatically — no manual subscriptions needed.
    effect(() => {
      const forecastData = this.forecast();
      const currentUnit = this.unit();
      const darkMode = this.isDarkMode();

      if (forecastData.length > 0) {
        this.buildChart(forecastData, currentUnit, darkMode);
      }
    });
  }

  ngOnDestroy(): void {
    // Always destroy Chart.js instances when the component is destroyed.
    // Failing to do this causes memory leaks and "canvas already in use" errors
    this.destroyChart();
  }

  // ─── Private Methods ────────────────────────────────────────────────────

  private buildChart(
    forecast: DailyForecast[],
    unit: 'F' | 'C',
    darkMode: boolean
  ): void {
    this.destroyChart();

    // ── Derive chart data from forecast input ──────────────────────────
    const labels = forecast.map(d => d.date.split(',')[0]); // "Monday" only

    const highs = forecast.map(d => this.convertTemp(d.temp_max, unit));
    const lows = forecast.map(d => this.convertTemp(d.temp_min, unit));

    // ── Color tokens based on dark mode ───────────────────────────────
    const gridColor = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
    const labelColor = darkMode ? '#9ca3af' : '#6b7280';
    const tooltipBg = darkMode ? '#1f2937' : '#ffffff';
    const tooltipText = darkMode ? '#f9fafb' : '#111827';

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: `High °${unit}`,
            data: highs,
            borderColor: '#f97316',       // orange-500
            backgroundColor: 'rgba(249, 115, 22, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#f97316',
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: false,
            tension: 0.4                  // smooth curves
          },
          {
            label: `Low °${unit}`,
            data: lows,
            borderColor: '#3b82f6',       // blue-500
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#3b82f6',
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true,                   // fill area between line and axis
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          // Show tooltip for both datasets when hovering near any point
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            labels: {
              color: labelColor,
              font: { size: 13 }
            }
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: tooltipText,
            bodyColor: tooltipText,
            borderColor: darkMode ? '#374151' : '#e5e7eb',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              // Customize tooltip label to include degree symbol
              label: (context) => {
                return ` ${context.dataset.label}: ${context.parsed.y}°${unit}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: labelColor }
          },
          y: {
            grid: { color: gridColor },
            ticks: {
              color: labelColor,
              // Add degree symbol to y-axis labels
              callback: (value) => `${value}°`
            }
          }
        }
      }
    });
  }

  private destroyChart(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  private convertTemp(celsius: number, unit: 'F' | 'C'): number {
    if (unit === 'F') {
      return Math.round(celsius * 9 / 5 + 32);
    }
    return Math.round(celsius);
  }
}