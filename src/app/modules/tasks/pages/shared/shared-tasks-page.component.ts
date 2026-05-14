import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TasksService } from '../../services/tasks/tasks.service';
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
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);

  protected readonly tasks: Signal<Task[]> = toSignal(this.tasksService.sharedTasks$, {
    initialValue: [],
  });

  protected async toggleComplete(task: Task): Promise<void> {
    await this.tasksService.updateTask(task.id, { completed: !task.completed });
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }
}
