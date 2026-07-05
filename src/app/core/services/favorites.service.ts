import { Injectable, signal, effect } from '@angular/core';

const STORAGE_KEY = 'weather-app-favorites';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {

  // ─── Signals ────────────────────────────────────────────────────────────

  // Holds the list of favorite city names
  // Initialized by reading from localStorage immediately
  favorites = signal<string[]>(this.loadFromStorage());

  constructor() {
    // ─── Effect ───────────────────────────────────────────────────────────
    // Effects run automatically whenever a signal they read INSIDE them changes.
    // Here: any time favorites() changes (add, remove, reorder), this effect
    // re-runs and writes the new list to localStorage.
    //
    // This replaces what you'd normally do manually after every mutation —
    // instead, we mutate the signal and the side effect happens automatically.
    effect(() => {
      const currentFavorites = this.favorites();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentFavorites));
    });
  }

  // ─── Public Methods ─────────────────────────────────────────────────────

  addFavorite(city: string): void {
    // Avoid duplicates (case-insensitive check)
    const exists = this.favorites().some(
      fav => fav.toLowerCase() === city.toLowerCase()
    );

    if (!exists) {
      // .update() gives us the current value and we return the new value
      // This is the correct way to mutate a signal based on its current state
      this.favorites.update(current => [...current, city]);
    }
  }

  removeFavorite(city: string): void {
    this.favorites.update(current =>
      current.filter(fav => fav.toLowerCase() !== city.toLowerCase())
    );
  }

  isFavorite(city: string): boolean {
    return this.favorites().some(
      fav => fav.toLowerCase() === city.toLowerCase()
    );
  }

  toggleFavorite(city: string): void {
    if (this.isFavorite(city)) {
      this.removeFavorite(city);
    } else {
      this.addFavorite(city);
    }
  }

  // ─── Private Methods ────────────────────────────────────────────────────

  private loadFromStorage(): string[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    try {
      return JSON.parse(stored);
    } catch {
      // If localStorage has corrupted/invalid JSON, fail safely
      return [];
    }
  }
}