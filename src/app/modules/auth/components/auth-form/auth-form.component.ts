import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { AuthMode } from '../../models/auth-mode';

@Component({
  selector: 'app-auth-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth-form.component.html',
  styleUrl: './auth-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthFormComponent {
  private readonly auth = inject(AuthService);

  readonly mode = input<AuthMode>('login');
  readonly success = output<void>();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    email: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    await this.runAuth(() =>
      this.mode() === 'login'
        ? this.auth.signIn(email, password)
        : this.auth.signUp(email, password),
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
      this.error.set(err instanceof Error ? err.message : 'Неизвестная ошибка');
    } finally {
      this.loading.set(false);
    }
  }
}
