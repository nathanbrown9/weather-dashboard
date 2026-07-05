import { Injectable, signal, effect } from '@angular/core';

const STORAGE_KEY = 'weather-app-theme';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  // ─── Signal ─────────────────────────────────────────────────────────────
  // Initialize from localStorage so preference survives refresh
  // Falls back to checking the OS-level dark mode preference
  isDarkMode = signal<boolean>(this.loadThemePreference());

  constructor() {
    // ─── Effect ─────────────────────────────────────────────────────────
    // Runs immediately on init, then again any time isDarkMode() changes.
    // This is the ONLY place in the entire app that touches the DOM for theme.
    // Every component just reads isDarkMode() — none of them touch the DOM.
    effect(() => {
      const dark = this.isDarkMode();

      // Add or remove the 'dark' class on <html>
      // Tailwind's darkMode: 'class' watches for exactly this
      if (dark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // Persist the preference
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dark));
    });
  }

  // ─── Public Methods ──────────────────────────────────────────────────────

  toggleDarkMode(): void {
    this.isDarkMode.update(current => !current);
  }

  // ─── Private Methods ─────────────────────────────────────────────────────

  private loadThemePreference(): boolean {
    const stored = localStorage.getItem(STORAGE_KEY);

    // If user has visited before, use their saved preference
    if (stored !== null) {
      return JSON.parse(stored);
    }

    // First visit — check if their OS is set to dark mode
    // window.matchMedia is the browser API for reading OS-level preferences
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}