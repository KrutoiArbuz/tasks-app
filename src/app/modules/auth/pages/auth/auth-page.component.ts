import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthFormComponent } from '../../components/auth-form/auth-form.component';
import { AuthMode } from '../../models/auth-mode';

@Component({
  selector: 'app-auth-page',
  imports: [AuthFormComponent],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthPageComponent {
  private readonly router = inject(Router);

  readonly mode = input<AuthMode>('login');

  protected async onSuccess(): Promise<void> {
    await this.router.navigate(['/lists']);
  }
}
