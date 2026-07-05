import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css'
})
export class SearchBarComponent {

  // ─── Local Signal ──────────────────────────────────────────────────────
  // This signal is private to this component — it only tracks what the
  // user has typed. It never leaves this component directly.
  searchQuery = signal<string>('');

  // ─── Output ────────────────────────────────────────────────────────────
  // output() is the modern Angular 17+ replacement for @Output() + EventEmitter
  // The parent listens to this with (citySearch)="onSearch($event)"
  citySearch = output<string>();

  onInputChange(value: string): void {
    this.searchQuery.set(value);
  }

  onSearch(): void {
    const query = this.searchQuery().trim();
    if (query.length === 0) return;

    // Emit the city name up to the parent smart component
    this.citySearch.emit(query);

    // Clear the input after searching
    this.searchQuery.set('');
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onSearch();
    }
  }
}