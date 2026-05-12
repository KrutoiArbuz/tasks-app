import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-notification-form-field',
  imports: [ReactiveFormsModule],
  templateUrl: './notification-form-field.component.html',
  styleUrl: './notification-form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFormFieldComponent {
  readonly group = input.required<FormGroup>();
}
