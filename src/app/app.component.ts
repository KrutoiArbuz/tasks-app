import { TuiRoot } from '@taiga-ui/core';
import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnalyticsService } from './core/services/analytics/analytics.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TuiRoot, TuiRoot],
  templateUrl: './app.component.html',
  styleUrl: './app.component.less',
})
export class AppComponent {
  private readonly analyticsService = inject(AnalyticsService);

  constructor() {
    effect(() => {
      this.analyticsService.reportWebVitals();
    });
  }
}
