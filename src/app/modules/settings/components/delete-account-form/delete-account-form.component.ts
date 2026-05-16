import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FirebaseError } from '@angular/fire/app';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';

@Component({
  selector: 'app-delete-account-form',
  templateUrl: './delete-account-form.component.html',
  styleUrl: './delete-account-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteAccountFormComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly deleting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly confirmDelete = signal(false);

  protected async deleteAccount(): Promise<void> {
    if (this.deleting()) return;
    this.deleting.set(true);
    this.error.set(null);
    try {
      await this.auth.deleteAccount();
      await this.router.navigate(['/login']);
    } catch (err: unknown) {
      const isRecentLogin =
        err instanceof FirebaseError && err.code === 'auth/requires-recent-login';
      this.error.set(
        isRecentLogin ? mapFirebaseError(err) : 'Не удалось удалить аккаунт. Попробуйте ещё раз.',
      );
      this.confirmDelete.set(false);
    } finally {
      this.deleting.set(false);
    }
  }
}
