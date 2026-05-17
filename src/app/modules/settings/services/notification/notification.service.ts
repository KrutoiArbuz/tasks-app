import { DestroyRef, effect, inject, Injectable, signal, computed, untracked } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs';
import { TasksService } from '../../../tasks/services/tasks/tasks.service';
import { Task } from '../../../tasks/models/task.model';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { DEFAULT_USER_SETTINGS } from '../../../auth/models/user.model';
import { AnalyticsService } from '../../../../core/services/analytics/analytics.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly tasksService = inject(TasksService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly usersService = inject(UsersService);
  private readonly router = inject(Router);
  private readonly analytics = inject(AnalyticsService);

  readonly deadlineNotifications = signal<boolean>(DEFAULT_USER_SETTINGS.deadlineNotifications);
  readonly hoursBeforeDeadline = signal<number>(DEFAULT_USER_SETTINGS.hoursBeforeDeadline);

  private readonly now = signal(Date.now());
  private readonly notifiedIds = new Set<string>();

  readonly permissionGranted = signal(
    typeof Notification !== 'undefined' && Notification.permission === 'granted',
  );

  private readonly settings = computed(() => ({
    deadlineNotifications: this.deadlineNotifications(),
    hoursBeforeDeadline: this.hoursBeforeDeadline(),
  }));
  private readonly settings$ = toObservable(this.settings);

  readonly pendingDeadlines = computed<Task[]>(() => {
    if (!this.deadlineNotifications()) return [];

    const tasks = this.tasksService.tasks();
    const now = this.now();
    const window = this.hoursBeforeDeadline() * 60 * 60 * 1000;

    return tasks.filter((task) => {
      if (task.completed || !task.deadline) return false;
      const timeUntil = task.deadline.toMillis() - now;
      return timeUntil > 0 && timeUntil <= window;
    });
  });

  constructor() {
    const interval = setInterval(() => this.now.set(Date.now()), 60_000);
    this.destroyRef.onDestroy(() => clearInterval(interval));

    toObservable(this.auth.currentUser)
      .pipe(
        filter((user) => user !== null),
        switchMap((user) => this.usersService.getSettings(user.uid)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((settings) => {
        this.deadlineNotifications.set(settings.deadlineNotifications);
        this.hoursBeforeDeadline.set(settings.hoursBeforeDeadline);
      });

    this.settings$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(
          (a, b) =>
            a.deadlineNotifications === b.deadlineNotifications &&
            a.hoursBeforeDeadline === b.hoursBeforeDeadline,
        ),
        filter(() => this.auth.currentUser() !== null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((patch) => {
        this.usersService.updateSettings(patch).catch((err) => console.error(err));
      });

    effect(() => {
      const pending = this.pendingDeadlines();
      if (!pending.length || !this.permissionGranted()) return;

      untracked(() => {
        for (const task of pending) {
          if (this.notifiedIds.has(task.id)) continue;
          this.notifiedIds.add(task.id);

          const hours = Math.ceil((task.deadline!.toMillis() - this.now()) / 3_600_000);
          const n = new Notification('Дедлайн скоро!', {
            body: `"${task.title}" — через ${hours} ч.`,
            icon: '/favicon.ico',
            tag: task.id,
          });
          this.analytics.trackEvent('notification_shown', {
            type: 'deadline_reminder',
          });
          n.onclick = () => {
            window.focus();
            this.router.navigate(['/tasks', task.id]);
          };
        }
      });
    });
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;
    const result = await Notification.requestPermission();
    const granted = result === 'granted';
    this.permissionGranted.set(granted);
    return granted;
  }

  checkNow(): void {
    this.permissionGranted.set(
      typeof Notification !== 'undefined' && Notification.permission === 'granted',
    );
    this.notifiedIds.clear();
    this.now.set(Date.now());
  }
}
