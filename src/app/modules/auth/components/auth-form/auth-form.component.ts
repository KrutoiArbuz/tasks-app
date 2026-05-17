import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  TuiButton,
  TuiError,
  TuiInput,
  TuiLabel,
  TuiNotification,
  TuiTextfield,
} from '@taiga-ui/core';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { AuthService } from '../../services/auth/auth.service';
import { AuthMode } from '../../models/auth-mode';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';
import { getControlError } from '../../../../shared/utils/form-errors';

@Component({
  selector: 'app-auth-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TuiButton,
    TuiCardLarge,
    TuiError,
    TuiHeader,
    TuiInput,
    TuiLabel,
    TuiNotification,
    TuiTextfield,
  ],
  templateUrl: './auth-form.component.html',
  styleUrl: './auth-form.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthFormComponent {
  private readonly auth = inject(AuthService);

  readonly mode = input<AuthMode>('login');
  readonly success = output<void>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly controlError = getControlError;

  protected readonly form = new FormGroup({
    displayName: new FormControl<string>('', { nonNullable: true }),

    email: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    repeatPassword: new FormControl<string>('', {
      nonNullable: true,
    }),
  });

  constructor() {
    effect(() => {
      const mode = this.mode();
      const nameControl = this.form.controls.displayName;
      const repeatPasswordControl = this.form.controls.repeatPassword;

      if (mode === 'register') {
        nameControl.setValidators([Validators.required]);
        repeatPasswordControl.setValidators([Validators.required, Validators.minLength(6)]);
      } else {
        nameControl.clearValidators();
        repeatPasswordControl.clearValidators();
      }

      nameControl.updateValueAndValidity();
      repeatPasswordControl.updateValueAndValidity();
    });
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password, displayName, repeatPassword } = this.form.getRawValue();
    if (this.mode() === 'register' && password !== repeatPassword) {
      this.error.set('Пароли не совпадают');
      return;
    }
    await this.runAuth(() =>
      this.mode() === 'login'
        ? this.auth.signIn(email, password)
        : this.auth.signUp(email, password, displayName),
    );
  }

  protected async signInWithGoogle(): Promise<void> {
    await this.runAuth(() => this.auth.signInWithGoogle());
  }

  private async runAuth(fn: () => Promise<unknown>): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await fn();
      this.success.emit();
    } catch (err) {
      this.error.set(mapFirebaseError(err));
    } finally {
      this.loading.set(false);
    }
  }
}
