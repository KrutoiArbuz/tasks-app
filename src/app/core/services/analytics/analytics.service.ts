import { inject, Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { Analytics, getAnalytics, logEvent, setUserId } from 'firebase/analytics';
import { Auth, user } from '@angular/fire/auth';
import { onLCP, onINP, onCLS, onTTFB, onFCP, Metric } from 'web-vitals';
import { environment } from '../../../../environments/environment';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { addBreadcrumb, setUser } from '@sentry/angular';

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly analytics: Analytics;
  private readonly auth = inject(Auth, { optional: true });

  constructor() {
    const app = initializeApp(environment.firebase);
    this.analytics = getAnalytics(app);

    if (this.auth) {
      user(this.auth)
        .pipe(takeUntilDestroyed())
        .subscribe((firebaseUser) => {
          if (firebaseUser) {
            this.setUserContext(firebaseUser.uid, firebaseUser.email || '');
          } else {
            this.clearUserContext();
          }
        });
    }
  }

  private setUserContext(uid: string, email: string): void {
    setUser({ id: uid, email });
    setUserId(this.analytics, uid);
  }

  private clearUserContext(): void {
    setUser(null);
    setUserId(this.analytics, '');
  }

  trackEvent(eventName: string, params?: AnalyticsParams): void {
    logEvent(this.analytics, eventName, params);

    addBreadcrumb({
      category: 'analytics',
      message: eventName,
      data: params,
      level: 'info',
    });
  }

  reportWebVitals(): void {
    const sendToAnalytics = (metric: Metric): void => {
      const params: AnalyticsParams = {
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        event_label: metric.id,
        non_interaction: true,
      };

      logEvent(this.analytics, metric.name, params);
    };

    onCLS(sendToAnalytics);
    onFCP(sendToAnalytics);
    onINP(sendToAnalytics);
    onLCP(sendToAnalytics);
    onTTFB(sendToAnalytics);
  }
}
