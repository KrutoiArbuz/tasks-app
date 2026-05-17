import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProfileFormComponent } from '../../components/profile-form/profile-form.component';
import { SettingsFormComponent } from '../../components/settings-form/settings-form.component';
import { DeleteAccountFormComponent } from '../../components/delete-account-form/delete-account-form.component';
import { LogoutButtonComponent } from '../../components/logout-button/logout-button.component';

@Component({
  selector: 'app-settings-page',
  imports: [
    ProfileFormComponent,
    SettingsFormComponent,
    DeleteAccountFormComponent,
    LogoutButtonComponent,
  ],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {}
