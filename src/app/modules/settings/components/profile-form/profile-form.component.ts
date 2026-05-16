import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';

@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileFormComponent {
  private readonly authService = inject(AuthService);
  private readonly usersService = inject(UsersService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly saved = signal(false);

  protected readonly form = new FormGroup({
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
          displayName: user.displayName,
          photoURL: user.photoURL,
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
      await this.usersService.updateUserProfile({ displayName, photoURL: photoURL || '' });
      this.form.markAsPristine();
      this.saved.set(true);
    } catch (err) {
      this.error.set(mapFirebaseError(err));
    } finally {
      this.loading.set(false);
    }
  }
}
