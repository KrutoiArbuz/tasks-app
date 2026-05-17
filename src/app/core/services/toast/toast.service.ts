import { inject, Injectable } from '@angular/core';
import { TuiToastService } from '@taiga-ui/kit';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toasts = inject(TuiToastService);

  success(message: string): void {
    this.toasts.open(message, { data: '@tui.check' }).subscribe();
  }

  error(message: string): void {
    this.toasts.open(message, { data: '@tui.triangle-alert' }).subscribe();
  }

  info(message: string): void {
    this.toasts.open(message, { data: '@tui.info' }).subscribe();
  }
}
