import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TuiButton, TuiLabel } from '@taiga-ui/core';
import { TuiSegmented, TuiSwitch } from '@taiga-ui/kit';
import { NotificationService } from '../../services/notification/notification.service';

const HOUR_OPTIONS: readonly number[] = [1, 6, 24, 72];

@Component({
  selector: 'app-settings-form',
  imports: [ReactiveFormsModule, TuiButton, TuiLabel, TuiSegmented, TuiSwitch],
  templateUrl: './settings-form.component.html',
  styleUrl: './settings-form.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsFormComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notification = inject(NotificationService);

  protected readonly hourOptions = HOUR_OPTIONS;
  protected readonly permissionGranted = this.notification.permissionGranted;

  protected readonly deadlineControl = new FormControl<boolean>(
    this.notification.deadlineNotifications(),
    { nonNullable: true },
  );

  protected readonly hoursControl = new FormControl<number>(
    this.notification.hoursBeforeDeadline(),
    { nonNullable: true },
  );

  constructor() {
    this.deadlineControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.notification.deadlineNotifications.set(value));

    this.hoursControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.notification.hoursBeforeDeadline.set(value));
  }

  protected formatHours(hours: number): string {
    if (hours >= 24 && hours % 24 === 0) {
      const days = hours / 24;
      return `${days} день`;
    }
    return `${hours} час`;
  }

  protected async requestPermission(): Promise<void> {
    await this.notification.requestPermission();
  }
}
