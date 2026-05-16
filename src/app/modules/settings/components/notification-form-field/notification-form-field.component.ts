import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { NotificationService } from '../../services/notification/notification.service';

@Component({
  selector: 'app-notification-form-field',
  imports: [ReactiveFormsModule],
  templateUrl: './notification-form-field.component.html',
  styleUrl: './notification-form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFormFieldComponent {
  readonly group = input.required<FormGroup>();

  protected readonly notification = inject(NotificationService);

  protected async requestPermission(): Promise<void> {
    await this.notification.requestPermission();
  }

  protected checkNow(): void {
    this.notification.checkNow();
  }
}
