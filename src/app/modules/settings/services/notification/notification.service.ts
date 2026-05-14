import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { TasksService } from '../../../tasks/services/tasks/tasks.service';
import { Task } from '../../../tasks/models/task.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private tasksService = inject(TasksService);
  private readonly destroyRef = inject(DestroyRef);

  readonly deadlineNotifications = signal<boolean>(
    localStorage.getItem('deadlineNotifications') !== 'false',
  );

  readonly hoursBeforeDeadline = signal<number>(
    Number(localStorage.getItem('hoursBeforeDeadline') ?? 24),
  );

  private readonly now = signal(Date.now());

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

    effect(() => {
      localStorage.setItem('deadlineNotifications', String(this.deadlineNotifications()));
      localStorage.setItem('hoursBeforeDeadline', String(this.hoursBeforeDeadline()));
    });
  }
}
