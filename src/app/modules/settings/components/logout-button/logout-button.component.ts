import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';

@Component({
  selector: 'app-logout-button',
  imports: [TuiButton],
  templateUrl: './logout-button.component.html',
  styleUrl: './logout-button.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoutButtonComponent {
  private readonly auth = inject(AuthService);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected logout(): void {
    this.dialogs
      .confirm({
        title: 'Выйти из аккаунта?',
        message: 'Вам потребуется снова ввести почту и пароль для входа.',
        confirmText: 'Выйти',
        cancelText: 'Остаться',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.auth.signOut();
          await this.router.navigate(['/login']);
        } catch {
          this.toasts.error('Не удалось выйти из аккаунта');
        }
      });
  }
}
