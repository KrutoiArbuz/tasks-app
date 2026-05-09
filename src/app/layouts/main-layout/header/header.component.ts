import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { UiService } from '../../../core/services/ui/ui.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly ui = inject(UiService);

  protected readonly user = this.auth.currentUser;
  protected readonly theme = this.ui.theme;

  protected toggleSidebar(): void {
    this.ui.sidebarOpen.update((open) => !open);
  }

  protected toggleTheme(): void {
    this.ui.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
