import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TasksService } from '../../services/tasks/tasks.service';
import { ListsService } from '../../../lists/services/lists/lists.service';
import { Task } from '../../models/task.model';
import { List } from '../../../lists/models/list.model';
import { TaskCardComponent } from '../../../../shared/ui/task-card/task-card.component';
import { ListItemComponent } from '../../../../shared/ui/list-item/list-item.component';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { AnalyticsService } from '../../../../core/services/analytics/analytics.service';

@Component({
  selector: 'app-shared-with-me-page',
  imports: [TaskCardComponent, ListItemComponent],
  templateUrl: './shared-with-me-page.component.html',
  styleUrl: './shared-with-me-page.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedWithMePageComponent {
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);
  private readonly router = inject(Router);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly analytics = inject(AnalyticsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly tasks = this.tasksService.sharedTasks;
  protected readonly lists = this.listsService.sharedLists;

  protected async toggleComplete(task: Task): Promise<void> {
    try {
      await this.tasksService.updateTask(task.id, { completed: !task.completed });
      this.analytics.trackEvent('task_completed', { task_id: task.id });
    } catch {
      this.toasts.error('Не удалось обновить задачу');
    }
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }

  protected openList(listId: string): void {
    this.router.navigate(['/lists', listId]);
  }

  protected shareTask(task: Task): void {
    this.analytics.trackEvent('task_shared', { method: 'email' });
    this.dialogs
      .shareTask(task.id, task.title)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected deleteTask(task: Task): void {
    this.dialogs
      .confirm({
        title: 'Удалить задачу?',
        message: `Задача <b>«${task.title}»</b> будет удалена без возможности восстановления.`,
        confirmText: 'Удалить',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.tasksService.deleteTask(task.id);
          this.toasts.success('Задача удалена');
        } catch {
          this.toasts.error('Не удалось удалить задачу');
        }
      });
  }

  protected shareList(list: List): void {
    this.dialogs
      .shareList(list.id, list.title)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected deleteList(list: List): void {
    this.dialogs
      .confirm({
        title: 'Удалить список?',
        message: `Список <b>«${list.title}»</b> и все его задачи будут удалены без возможности восстановления.`,
        confirmText: 'Удалить',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.listsService.deleteList(list.id);
          this.analytics.trackEvent('list_deleted', { list_id: list.id });
          this.toasts.success('Список удалён');
        } catch {
          this.toasts.error('Не удалось удалить список');
        }
      });
  }
}
