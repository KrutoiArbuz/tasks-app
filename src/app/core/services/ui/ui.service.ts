import { computed, effect, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly userTheme = signal<Theme>((localStorage.getItem('theme') as Theme) ?? 'light');

  private readonly systemDarkMode = signal<boolean>(
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  readonly actualTheme = computed<Theme>(() => {
    return this.userTheme() === 'system'
      ? this.systemDarkMode()
        ? 'dark'
        : 'light'
      : this.userTheme();
  });

  readonly sidebarOpen = signal<boolean>(true);

  constructor() {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      this.systemDarkMode.set(e.matches);
    });

    effect(() => {
      const theme = this.userTheme();

      localStorage.setItem('theme', theme);
    });
  }
}
