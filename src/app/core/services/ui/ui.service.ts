import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly theme = signal<Theme>('light');
  readonly sidebarOpen = signal<boolean>(true);
}
