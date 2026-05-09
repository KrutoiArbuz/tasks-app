import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthFormComponent } from '../../components/auth-form/auth-form.component';
import { toAuthMode } from '../../models/auth-mode';

@Component({
  selector: 'app-auth-page',
  imports: [AuthFormComponent],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthPageComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly mode = toSignal(this.route.data.pipe(map((d) => toAuthMode(d['mode']))), {
    initialValue: toAuthMode(undefined),
  });

  protected async onSuccess(): Promise<void> {
    await this.router.navigate(['/lists']);
  }
}
