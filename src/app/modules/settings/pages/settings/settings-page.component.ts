import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProfileFormComponent } from '../../components/profile-form/profile-form.component';
import { SettingsFormComponent } from '../../components/settings-form/settings-form.component';

@Component({
  selector: 'app-settings-page',
  imports: [ProfileFormComponent, SettingsFormComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {}
