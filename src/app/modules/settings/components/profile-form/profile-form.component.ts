import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiButton, TuiInput, TuiLabel, TuiTextfield } from '@taiga-ui/core';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';
import { UserAvatarComponent } from '../../../../shared/ui/user-avatar/user-avatar.component';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { getControlError } from '../../../../shared/utils/form-errors';

@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule, TuiButton, TuiInput, TuiLabel, TuiTextfield, UserAvatarComponent],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileFormComponent {
  private readonly authService = inject(AuthService);
  private readonly usersService = inject(UsersService);
  private readonly toasts = inject(ToastService);

  protected readonly loading = signal(false);
  protected readonly user = this.authService.currentUser;
  protected readonly controlError = getControlError;

  protected readonly form = new FormGroup({
    displayName: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    photoURL: new FormControl<string>('', { nonNullable: true }),
  });

  protected readonly previewName = computed(() => {
    const value = this.form.controls.displayName.value;
    return value.trim() || this.user()?.email || '';
  });

  constructor() {
    effect(() => {
      const user = this.user();
      if (user && untracked(() => this.form.pristine)) {
        this.form.patchValue({
          displayName: user.displayName,
          photoURL: user.photoURL,
        });
      }
    });
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.loading() || this.form.pristine) {
      this.form.markAllAsTouched();
      return;
    }

    const { displayName, photoURL } = this.form.getRawValue();
    this.loading.set(true);

    try {
      await this.usersService.updateUserProfile({ displayName, photoURL });
      this.form.markAsPristine();
      this.toasts.success('Профиль обновлён');
    } catch (err) {
      this.toasts.error(mapFirebaseError(err));
    } finally {
      this.loading.set(false);
    }
  }
}
