import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { UiService, Theme } from '../../../core/services/ui/ui.service';
import { UserAvatarComponent } from '../../../shared/ui/user-avatar/user-avatar.component';
import { AnalyticsService } from '../../../core/services/analytics/analytics.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, TuiButton, UserAvatarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly ui = inject(UiService);
  private readonly analytics = inject(AnalyticsService);

  protected readonly user = this.auth.currentUser;
  protected readonly userTheme = this.ui.userTheme;

  protected readonly themeIcon = computed<string>(() => {
    switch (this.userTheme()) {
      case 'light':
        return '@tui.sun';
      case 'dark':
        return '@tui.moon';
      default:
        return '@tui.monitor';
    }
  });

  protected toggleSidebar(): void {
    this.ui.sidebarOpen.update((open) => !open);
  }

  protected toggleTheme(): void {
    const order: Theme[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(this.userTheme()) + 1) % order.length];
    this.ui.userTheme.set(next);
    this.analytics.trackEvent('theme_changed', { theme: next });
  }
}
