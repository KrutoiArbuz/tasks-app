import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { timer } from 'rxjs';
import { UiService, Theme } from '../../../../core/services/ui/ui.service';

@Component({
  selector: 'app-notification-form',
  imports: [ReactiveFormsModule],
  templateUrl: './notification-form.component.html',
  styleUrl: './notification-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFormComponent {
  private readonly ui = inject(UiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly saved = signal(false);

  readonly form = new FormGroup({
    darkMode: new FormControl<boolean>(this.ui.theme() === 'dark', { nonNullable: true }),
    deadlineNotifications: new FormControl<boolean>(this.ui.deadlineNotifications(), {
      nonNullable: true,
    }),
    hoursBeforeDeadline: new FormControl<number>(this.ui.hoursBeforeDeadline(), {
      nonNullable: true,
    }),
  });

  protected save(): void {
    const { darkMode, deadlineNotifications, hoursBeforeDeadline } = this.form.getRawValue();
    const theme: Theme = darkMode ? 'dark' : 'light';
    this.ui.theme.set(theme);
    this.ui.deadlineNotifications.set(deadlineNotifications);
    this.ui.hoursBeforeDeadline.set(hoursBeforeDeadline);

    this.saved.set(true);
    timer(2000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.saved.set(false));
  }
}
