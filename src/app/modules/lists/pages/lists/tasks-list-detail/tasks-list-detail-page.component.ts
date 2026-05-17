import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal, toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, skipWhile } from 'rxjs';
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
import { Task } from '../../../../tasks/models/task.model';
import { TaskCardComponent } from '../../../../../shared/ui/task-card/task-card.component';
import { UserAvatarComponent } from '../../../../../shared/ui/user-avatar/user-avatar.component';
import { DialogService } from '../../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../../core/services/toast/toast.service';
import { AnalyticsService } from '../../../../../core/services/analytics/analytics.service';

@Component({
  selector: 'app-tasks-list-detail-page',
  imports: [
    SlicePipe,
    ReactiveFormsModule,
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
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly analytics = inject(AnalyticsService);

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

  private readonly usersCache = signal<Map<string, User>>(new Map());

  protected readonly members = computed(() => {
    const cache = this.usersCache();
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

  protected readonly menuOpen = signal(false);
  protected readonly isSubmitting = signal(false);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    toObservable(this.listsService.lists)
      .pipe(
        filter(() => this.auth.currentUser() !== null),
        skipWhile((lists) => !lists.some((l) => l.id === this.listId())),
        filter((lists) => !lists.some((l) => l.id === this.listId())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.router.navigate(['/lists']));

    effect(() => {
      const uids = this.memberUids();
      const cache = this.usersCache();
      const missing = uids.filter((id) => !cache.has(id));
      if (missing.length === 0) return;
      void this.loadUsers(missing);
    });
  }

  private async loadUsers(uids: string[]): Promise<void> {
    const fetched = await Promise.all(
      uids.map(
        async (id): Promise<[string, User | null]> => [id, await this.usersService.getUser(id)],
      ),
    );
    this.usersCache.update((prev) => {
      const next = new Map(prev);
      for (const [id, user] of fetched) {
        if (user) next.set(id, user);
      }
      return next;
    });
  }

  protected async createTask(): Promise<void> {
    const listId = this.listId();
    if (!listId || this.isSubmitting()) return;
    this.isSubmitting.set(true);
    try {
      const created = await this.tasksService.createTask({
        listId,
        title: 'Новая задача',
        description: '',
        deadline: null,
      });
      this.analytics.trackEvent('task_created', {
        has_deadline: false,
        priority: 'normal',
      });
      await this.router.navigate(['/tasks', created.id]);
    } catch {
      this.toasts.error('Не удалось создать задачу');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  protected async toggleComplete(task: Task): Promise<void> {
    try {
      await this.tasksService.updateTask(task.id, { completed: !task.completed });
      this.analytics.trackEvent('task_completed', { task_id: task.id });
    } catch {
      this.toasts.error('Не удалось обновить задачу');
    }
  }

  protected deleteTask(taskId: string): void {
    const task = this.allTasks().find((t) => t.id === taskId);
    if (!task) return;
    this.dialogs
      .confirm({
        title: 'Удалить задачу?',
        message: `Задача <b>«${task.title}»</b> будет удалена без возможности восстановления. Все комментарии и вложения тоже пропадут.`,
        confirmText: 'Удалить',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.tasksService.deleteTask(taskId);
          this.toasts.success('Задача удалена');
        } catch {
          this.toasts.error('Не удалось удалить задачу');
        }
      });
  }

  protected shareTask(taskId: string): void {
    const task = this.allTasks().find((t) => t.id === taskId);
    if (!task) return;
    this.analytics.trackEvent('task_shared', { method: 'email' });
    this.dialogs
      .shareTask(taskId, task.title)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }

  protected onShareList(): void {
    this.menuOpen.set(false);
    const l = this.list();
    if (!l) return;
    this.dialogs.shareList(l.id, l.title).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  protected onDeleteList(): void {
    this.menuOpen.set(false);
    const l = this.list();
    if (!l) return;
    this.dialogs
      .confirm({
        title: 'Удалить список?',
        message: `Список <b>«${l.title}»</b> и все его задачи будут удалены без возможности восстановления.`,
        confirmText: 'Удалить',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.listsService.deleteList(l.id);
          this.analytics.trackEvent('list_deleted', { list_id: l.id });
          this.toasts.success('Список удалён');
        } catch {
          this.toasts.error('Не удалось удалить список');
        }
      });
  }
}
