import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth, updateProfile } from '@angular/fire/auth';
import { AuthService } from '../../../auth/services/auth/auth.service';

@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileFormComponent {
  private readonly auth = inject(Auth);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saved = signal(false);

  readonly form = new FormGroup({
    displayName: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    photoURL: new FormControl<string>('', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user && untracked(() => this.form.pristine)) {
        this.form.patchValue({
          displayName: user.displayName ?? '',
          photoURL: user.photoURL ?? '',
        });
      }
    });
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.loading() || this.form.pristine) return;

    const { displayName, photoURL } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.saved.set(false);

    try {
      const firebaseUser = this.auth.currentUser;
      if (!firebaseUser) throw new Error('Not authenticated');

      await updateProfile(firebaseUser, { displayName, photoURL: photoURL || null });
      this.form.markAsPristine();
      this.saved.set(true);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      this.loading.set(false);
    }
  }
}
