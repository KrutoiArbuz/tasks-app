import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup } from '@angular/forms';
import { debounceTime, skip } from 'rxjs';
import { UiService, Theme } from '../../../../core/services/ui/ui.service';
import { NotificationService } from '../../services/notification/notification.service';
import { NotificationFormFieldComponent } from '../notification-form-field/notification-form-field.component';
import { ThemeFormFieldComponent } from '../theme-form-field/theme-form-field.component';

@Component({
  selector: 'app-settings-form',
  imports: [NotificationFormFieldComponent, ThemeFormFieldComponent],
  templateUrl: './settings-form.component.html',
  styleUrl: './settings-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsFormComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly ui = inject(UiService);
  private readonly notification = inject(NotificationService);

  readonly saved = signal(false);

  readonly themeControl = new FormControl<Theme>(this.ui.userTheme(), { nonNullable: true });

  readonly notificationGroup = new FormGroup({
    deadlineNotifications: new FormControl<boolean>(this.notification.deadlineNotifications(), {
      nonNullable: true,
    }),
    hoursBeforeDeadline: new FormControl<number>(this.notification.hoursBeforeDeadline(), {
      nonNullable: true,
    }),
  });

  constructor() {
    this.themeControl.valueChanges
      .pipe(skip(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((theme) => {
        this.ui.userTheme.set(theme);
        this.flashSaved();
      });

    this.notificationGroup.valueChanges
      .pipe(skip(1), debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(({ deadlineNotifications, hoursBeforeDeadline }) => {
        if (deadlineNotifications !== undefined) {
          this.notification.deadlineNotifications.set(deadlineNotifications);
        }
        if (hoursBeforeDeadline !== undefined) {
          this.notification.hoursBeforeDeadline.set(hoursBeforeDeadline);
        }
        this.flashSaved();
      });
  }

  private savedTimer: ReturnType<typeof setTimeout> | null = null;

  private flashSaved(): void {
    if (this.savedTimer) clearTimeout(this.savedTimer);
    this.saved.set(true);
    this.savedTimer = setTimeout(() => this.saved.set(false), 2000);
  }
}
