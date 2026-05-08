import { Injectable, computed, inject } from '@angular/core';
import { TasksService } from '../../../tasks/services/tasks/tasks.service';
import { Task } from '../../../tasks/models/task.model';

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private tasksService = inject(TasksService);

  readonly pendingDeadlines = computed<Task[]>(() => {
    const tasks = this.tasksService.tasks();
    const now = Date.now();

    return tasks.filter((task) => {
      if (task.completed || !task.deadline) return false;
      const timeUntil = task.deadline.toMillis() - now;
      return timeUntil > 0 && timeUntil <= TWENTY_FOUR_HOURS;
    });
  });
}
