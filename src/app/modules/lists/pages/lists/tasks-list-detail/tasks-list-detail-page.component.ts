import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Timestamp } from '@angular/fire/firestore';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, skipWhile } from 'rxjs';
import { TasksService } from '../../../../tasks/services/tasks/tasks.service';
import { ListsService } from '../../../services/lists/lists.service';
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
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);
  private readonly auth = inject(AuthService);

  readonly listId = input.required<string>();

  private readonly allTasks = computed(() =>
    this.tasksService.tasks().filter((t) => t.listId === this.listId()),
  );

  protected readonly searchQuery = signal('');

  protected readonly displayedTasks = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const tasks = this.allTasks();

    if (!query) {
      return tasks;
    }

    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query)),
    );
  });

  protected readonly showEditor = signal(false);
  protected readonly taskError = signal<string | null>(null);
  private readonly isSubmitting = signal(false);

  constructor() {
    toObservable(this.listsService.lists)
      .pipe(
        filter(() => this.auth.currentUser() !== null),
        skipWhile((lists) => !lists.some((l) => l.id === this.listId())),
        filter((lists) => !lists.some((l) => l.id === this.listId())),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.router.navigate(['/lists']));
  }

  protected async createTask(data: TaskFormValue): Promise<void> {
    const listId = this.listId();
    if (!listId || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.taskError.set(null);
    try {
      const input: TaskCreateInput = {
        listId,
        title: data.title,
        description: data.description,
        deadline: data.deadline ? Timestamp.fromDate(data.deadline) : null,
      };
      await this.tasksService.createTask(input);
      this.showEditor.set(false);
    } catch {
      this.taskError.set('Не удалось создать задачу. Попробуйте ещё раз.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  protected async toggleComplete(task: Task): Promise<void> {
    try {
      await this.tasksService.updateTask(task.id, { completed: !task.completed });
    } catch (err) {
      console.error('[TasksListDetail] toggleComplete error:', err);
    }
  }

  protected async deleteTask(taskId: string): Promise<void> {
    try {
      await this.tasksService.deleteTask(taskId);
    } catch (err) {
      console.error('[TasksListDetail] deleteTask error:', err);
    }
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }
}
