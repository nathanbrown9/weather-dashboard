import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tempUnit',
  standalone: true,
  // pure: true is the default — pipe only re-runs when its INPUT changes
  // This is optimal for performance — Angular won't re-run it on every
  // change detection cycle, only when temp or unit actually changes
  pure: true
})
export class TempUnitPipe implements PipeTransform {

  // transform() is the only required method on a pipe
  // value    → the number being piped (the temperature in Celsius)
  // unit     → the first argument passed after the pipe name
  // decimals → optional second argument for decimal places
  transform(value: number | null, unit: 'F' | 'C', decimals: number = 0): string {
    if (value === null || value === undefined) return '--';

    let converted: number;

    if (unit === 'F') {
      converted = value * 9 / 5 + 32;
    } else {
      converted = value;
    }

    // toFixed returns a string, which is what we want for display
    return `${converted.toFixed(decimals)}°${unit}`;
  }
}