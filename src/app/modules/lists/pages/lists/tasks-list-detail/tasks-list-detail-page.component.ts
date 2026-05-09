import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Timestamp } from 'firebase/firestore';
import { TasksService } from '../../../../tasks/services/tasks/tasks.service';
import { AuthService } from '../../../../auth/services/auth/auth.service';
import { Task, TaskCreateInput, TaskFormValue } from '../../../../tasks/models/task.model';
import { TaskEditorComponent } from '../../../../tasks/components/task-editor/task-editor.component';
import { TaskCardComponent } from '../../../../../shared/ui/task-card/task-card.component';

@Component({
  selector: 'app-tasks-list-detail-page',
  imports: [TaskEditorComponent, TaskCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './tasks-list-detail-page.component.scss',
  templateUrl: './tasks-list-detail-page.component.html',
})
export class TasksListDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);
  private readonly auth = inject(AuthService);

  readonly listId = toSignal(this.route.paramMap.pipe(map((p) => p.get('listId') ?? '')), {
    initialValue: '',
  });

  readonly tasks = computed(() =>
    this.tasksService.tasks().filter((t) => t.listId === this.listId()),
  );

  readonly showEditor = signal(false);
  private readonly isSubmitting = signal(false);

  protected async createTask(data: TaskFormValue): Promise<void> {
    const uid = this.auth.currentUser()?.uid;
    const listId = this.listId();
    if (!uid || !listId || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    try {
      const input: TaskCreateInput = {
        listId,
        ownerId: uid,
        title: data.title,
        description: data.description,
        deadline: data.deadline ? Timestamp.fromDate(data.deadline) : null,
      };
      await this.tasksService.createTask(input);
      this.showEditor.set(false);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  protected async toggleComplete(task: Task): Promise<void> {
    await this.tasksService.updateTask(task.id, { completed: !task.completed });
  }

  protected async deleteTask(taskId: string): Promise<void> {
    await this.tasksService.deleteTask(taskId);
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }
}
