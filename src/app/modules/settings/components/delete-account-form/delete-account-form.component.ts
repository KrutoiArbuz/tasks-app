import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { FirebaseError } from '@angular/fire/app';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';

@Component({
  selector: 'app-delete-account-form',
  imports: [TuiButton],
  templateUrl: './delete-account-form.component.html',
  styleUrl: './delete-account-form.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteAccountFormComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly deleting = signal(false);

  protected onDelete(): void {
    this.dialogs
      .confirm({
        title: 'Удалить аккаунт?',
        message:
          'Все ваши списки, задачи и комментарии будут удалены безвозвратно. Это действие нельзя отменить.',
        confirmText: 'Удалить аккаунт',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed || this.deleting()) return;
        this.deleting.set(true);
        try {
          await this.auth.deleteAccount();
          await this.router.navigate(['/login']);
        } catch (err: unknown) {
          const isRecentLogin =
            err instanceof FirebaseError && err.code === 'auth/requires-recent-login';
          this.toasts.error(
            isRecentLogin
              ? mapFirebaseError(err)
              : 'Не удалось удалить аккаунт. Попробуйте ещё раз.',
          );
        } finally {
          this.deleting.set(false);
        }
      });
  }
}
