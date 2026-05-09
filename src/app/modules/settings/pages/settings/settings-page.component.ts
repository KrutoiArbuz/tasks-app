import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProfileFormComponent } from '../../components/profile-form/profile-form.component';
import { NotificationFormComponent } from '../../components/notification-form/notification-form.component';

@Component({
  selector: 'app-settings-page',
  imports: [ProfileFormComponent, NotificationFormComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {}
