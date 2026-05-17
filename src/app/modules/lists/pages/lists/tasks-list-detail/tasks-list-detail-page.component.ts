import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal, toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Timestamp } from '@angular/fire/firestore';
import { filter, skipWhile, switchMap } from 'rxjs';
import {
  TuiButton,
  TuiDataList,
  TuiDropdown,
  TuiLoader,
  TuiTextfield,
  TuiInput,
} from '@taiga-ui/core';
import { SlicePipe } from '@angular/common';
import { TuiAvatarStack, TuiAvatar } from '@taiga-ui/kit';
import { TasksService } from '../../../../tasks/services/tasks/tasks.service';
import { ListsService } from '../../../services/lists/lists.service';
import { AuthService } from '../../../../auth/services/auth/auth.service';
import { UsersService } from '../../../../auth/services/users/users.service';
import { User } from '../../../../auth/models/user.model';
import { Task, TaskCreateInput, TaskFormValue } from '../../../../tasks/models/task.model';
import { TaskEditorComponent } from '../../../../tasks/components/task-editor/task-editor.component';
import { TaskCardComponent } from '../../../../../shared/ui/task-card/task-card.component';
import { UserAvatarComponent } from '../../../../../shared/ui/user-avatar/user-avatar.component';

@Component({
  selector: 'app-tasks-list-detail-page',
  imports: [
    SlicePipe,
    ReactiveFormsModule,
    TaskEditorComponent,
    TaskCardComponent,
    UserAvatarComponent,
    TuiButton,
    TuiDataList,
    TuiDropdown,
    TuiLoader,
    TuiTextfield,
    TuiInput,
    TuiAvatarStack,
    TuiAvatar,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './tasks-list-detail-page.component.less',
  templateUrl: './tasks-list-detail-page.component.html',
})
export class TasksListDetailPageComponent {
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);

  readonly listId = input.required<string>();

  protected readonly list = computed(() =>
    this.listsService.lists().find((l) => l.id === this.listId()),
  );

  protected readonly loading = this.listsService.isLoading;

  private readonly currentUid = computed(() => this.auth.currentUser()?.uid);

  private readonly memberUids = computed<string[]>(() => {
    const l = this.list();
    if (!l) return [];
    return [l.ownerId, ...l.sharedWith].filter((id, idx, arr) => arr.indexOf(id) === idx);
  });

  private readonly usersMap = toSignal(
    toObservable(this.memberUids).pipe(
      switchMap(async (uids) => {
        const fetched = await Promise.all(
          uids.map(async (id) => [id, await this.usersService.getUser(id)] as const),
        );
        return new Map(fetched.filter(([, user]) => !!user));
      }),
    ),
    { initialValue: new Map<string, User>() },
  );

  protected readonly members = computed(() => {
    const cache = this.usersMap();
    return this.memberUids().map((id) => {
      const user = cache.get(id);
      const name = user?.displayName?.trim() || user?.email || '…';
      return { uid: id, name, photoURL: user?.photoURL };
    });
  });

  protected readonly membersNamesLine = computed(() =>
    this.members()
      .map((m) => (m.uid === this.currentUid() ? 'Вы' : m.name))
      .join(', '),
  );

  protected readonly searchControl = new FormControl<string>('', { nonNullable: true });
  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  private readonly allTasks = computed(() =>
    this.tasksService.tasks().filter((t) => t.listId === this.listId()),
  );

  protected readonly displayedTasks = computed<Task[]>(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const tasks = this.allTasks();
    if (!query) return tasks;
    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query)),
    );
  });

  protected readonly showEditor = signal(false);
  protected readonly menuOpen = signal(false);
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

  protected shareTask(taskId: string): void {
    console.log('[TasksListDetail] share task', taskId);
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }

  protected onShareList(): void {
    this.menuOpen.set(false);
  }

  protected async onDeleteList(): Promise<void> {
    this.menuOpen.set(false);
    const id = this.listId();
    if (!id) return;
    await this.listsService.deleteList(id);
  }
}
