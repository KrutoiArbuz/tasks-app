import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TasksService } from '../../services/tasks/tasks.service';
import { Task } from '../../models/task.model';
import { ShareDialogComponent } from '../../components/share-dialog/share-dialog.component';
import { CommentThreadComponent } from '../../../comments/components/comment-thread/comment-thread.component';
import { DeadlineBadgeComponent } from '../../../../shared/ui/deadline-badge/deadline-badge.component';

@Component({
  selector: 'app-task-detail-page',
  imports: [ShareDialogComponent, CommentThreadComponent, DeadlineBadgeComponent],
  templateUrl: './task-detail-page.component.html',
  styleUrl: './task-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);

  readonly taskId = toSignal(this.route.paramMap.pipe(map((p) => p.get('taskId') ?? '')), {
    initialValue: '',
  });

  protected readonly task = signal<Task | null>(null);
  protected readonly loading = signal(true);
  protected readonly showShare = signal(false);

  constructor() {
    effect(async () => {
      const taskId = this.taskId();
      if (!taskId) return;

      this.loading.set(true);
      this.task.set(null);
      try {
        const task = await this.tasksService.getTask(taskId);
        this.task.set(task);
      } catch {
        this.task.set(null);
      } finally {
        this.loading.set(false);
      }
    });
  }

  protected async toggleComplete(): Promise<void> {
    const task = this.task();
    if (!task) return;

    const updated = { ...task, completed: !task.completed };
    this.task.set(updated);
    await this.tasksService.updateTask(task.id, { completed: updated.completed });
  }

  protected async deleteTask(): Promise<void> {
    const task = this.task();
    if (!task) return;

    await this.tasksService.deleteTask(task.id);
    await this.router.navigate(['/lists', task.listId]);
  }
}
