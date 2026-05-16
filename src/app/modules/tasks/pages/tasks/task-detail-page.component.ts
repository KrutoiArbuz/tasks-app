import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { debounceTime, from, of, share, switchMap } from 'rxjs';
import { catchError, filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TasksService } from '../../services/tasks/tasks.service';
import { Task } from '../../models/task.model';
import { ShareDialogComponent } from '../../components/share-dialog/share-dialog.component';
import { CommentThreadComponent } from '../../../comments/components/comment-thread/comment-thread.component';
import { DeadlineBadgeComponent } from '../../../../shared/ui/deadline-badge/deadline-badge.component';

@Component({
  selector: 'app-task-detail-page',
  imports: [ShareDialogComponent, CommentThreadComponent, DeadlineBadgeComponent],
  templateUrl: './task-detail-page.component.html',
  styleUrl: './task-detail-page.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailPageComponent {
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);

  readonly taskId = input.required<string>();

  protected readonly task = signal<Task | null>(null);
  protected readonly loading = signal(true);
  protected readonly showShare = signal(false);

  constructor() {
    toObservable(this.taskId)
      .pipe(
        filter(Boolean),
        switchMap((taskId) => {
          this.loading.set(true);
          this.task.set(null);
          return from(this.tasksService.getTask(taskId)).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(),
      )
      .subscribe((task) => {
        this.task.set(task);
        this.loading.set(false);
        if (!task) this.router.navigate(['/lists']);
      });

    const tasks$ = toObservable(this.tasksService.tasks).pipe(
      filter(() => !this.loading()),
      share(),
    );

    tasks$.pipe(takeUntilDestroyed()).subscribe((tasks) => {
      const found = tasks.find((t) => t.id === this.taskId());
      if (found) this.task.set(found);
    });

    tasks$
      .pipe(
        debounceTime(500),
        filter((tasks) => !tasks.find((t) => t.id === this.taskId())),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const task = this.task();
        this.router.navigate(task ? ['/lists', task.listId] : ['/']);
      });
  }

  protected async toggleComplete(): Promise<void> {
    const task = this.task();
    if (!task) return;

    const updated = { ...task, completed: !task.completed };
    this.task.set(updated);
    try {
      await this.tasksService.updateTask(task.id, { completed: updated.completed });
    } catch (err) {
      this.task.set(task);
      console.error('[TaskDetailPage] toggleComplete error:', err);
    }
  }

  protected async deleteTask(): Promise<void> {
    const task = this.task();
    if (!task) return;

    try {
      await this.tasksService.deleteTask(task.id);
      await this.router.navigate(['/lists', task.listId]);
    } catch (err) {
      console.error('[TaskDetailPage] deleteTask error:', err);
    }
  }
}
