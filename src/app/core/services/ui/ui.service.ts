import { effect, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly theme = signal<Theme>((localStorage.getItem('theme') as Theme) ?? 'light');

  readonly sidebarOpen = signal<boolean>(true);

  readonly deadlineNotifications = signal<boolean>(
    localStorage.getItem('deadlineNotifications') !== 'false',
  );

  readonly hoursBeforeDeadline = signal<number>(
    Number(localStorage.getItem('hoursBeforeDeadline') ?? 24),
  );

  constructor() {
    effect(() => {
      localStorage.setItem('theme', this.theme());
      localStorage.setItem('deadlineNotifications', String(this.deadlineNotifications()));
      localStorage.setItem('hoursBeforeDeadline', String(this.hoursBeforeDeadline()));
    });
  }
}
