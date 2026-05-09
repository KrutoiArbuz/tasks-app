import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import { TasksService } from '../../services/tasks/tasks.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Task } from '../../models/task.model';
import { TaskCardComponent } from '../../../../shared/ui/task-card/task-card.component';

@Component({
  selector: 'app-shared-tasks-page',
  imports: [TaskCardComponent],
  templateUrl: './shared-tasks-page.component.html',
  styleUrl: './shared-tasks-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedTasksPageComponent {
  private readonly auth = inject(AuthService);
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);

  protected readonly tasks = toSignal(
    toObservable(this.auth.currentUser).pipe(
      switchMap((user) =>
        user ? this.tasksService.subscribeToSharedTasks(user.uid) : of(new Array<Task>()),
      ),
    ),
    { initialValue: new Array<Task>() },
  );

  protected async toggleComplete(task: Task): Promise<void> {
    await this.tasksService.updateTask(task.id, { completed: !task.completed });
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }
}
