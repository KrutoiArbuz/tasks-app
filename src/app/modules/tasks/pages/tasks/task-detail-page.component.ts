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
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { catchError, debounceTime, filter, from, of, share, switchMap } from 'rxjs';
import {
  TuiButton,
  TuiCalendar,
  TuiCheckbox,
  TuiDataList,
  TuiDropdown,
  TuiError,
  TuiInput,
  TuiLabel,
  TuiLoader,
  TuiTextfield,
} from '@taiga-ui/core';
import { TuiInputDateTime, TuiTextarea } from '@taiga-ui/kit';
import { TasksService } from '../../services/tasks/tasks.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Task } from '../../models/task.model';
import { User } from '../../../auth/models/user.model';
import { TaskChatPanelComponent } from '../../components/task-chat-panel/task-chat-panel.component';
import { UserAvatarComponent } from '../../../../shared/ui/user-avatar/user-avatar.component';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { getControlError } from '../../../../shared/utils/form-errors';
import {
  DateTimeValue,
  dateTimeToTimestamp,
  timestampToDateTime,
} from '../../../../shared/utils/datetime';
import { AnalyticsService } from '../../../../core/services/analytics/analytics.service';

@Component({
  selector: 'app-task-detail-page',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TaskChatPanelComponent,
    UserAvatarComponent,
    TuiButton,
    TuiCalendar,
    TuiCheckbox,
    TuiDataList,
    TuiDropdown,
    TuiError,
    TuiInput,
    TuiInputDateTime,
    TuiLabel,
    TuiLoader,
    TuiTextarea,
    TuiTextfield,
  ],
  templateUrl: './task-detail-page.component.html',
  styleUrl: './task-detail-page.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailPageComponent {
  private readonly router = inject(Router);
  private readonly tasksService = inject(TasksService);
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly analytics = inject(AnalyticsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly taskId = input.required<string>();

  protected readonly task = signal<Task | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly mobileChatOpen = signal(false);

  protected readonly form = new FormGroup({
    title: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl<string>('', { nonNullable: true }),
    deadline: new FormControl<DateTimeValue>(null),
  });

  protected readonly controlError = getControlError;

  private readonly memberUids = computed<string[]>(() => {
    const t = this.task();
    if (!t) return [];
    return [t.ownerId, ...t.sharedWith].filter((id, idx, arr) => arr.indexOf(id) === idx);
  });

  private readonly usersCache = signal<Map<string, User>>(new Map());

  protected readonly members = computed(() => {
    const cache = this.usersCache();
    const currentUid = this.auth.currentUser()?.uid;
    return this.memberUids().map((uid) => {
      const user = cache.get(uid);
      const isMe = uid === currentUid;
      return {
        uid,
        displayName: isMe ? 'Я' : user?.displayName?.trim() || user?.email || '…',
        photoURL: user?.photoURL ?? '',
      };
    });
  });

  protected readonly membersNamesLine = computed(() =>
    this.members()
      .map((m) => m.displayName)
      .join(', '),
  );

  constructor() {
    toObservable(this.taskId)
      .pipe(
        filter(Boolean),
        switchMap((id) => {
          this.loading.set(true);
          this.task.set(null);
          this.form.reset();
          this.form.markAsPristine();
          return from(this.tasksService.getTask(id)).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((task) => {
        this.task.set(task);
        this.loading.set(false);
        if (!task) {
          this.router.navigate(['/lists']);
        }
      });

    const tasks$ = toObservable(this.tasksService.tasks).pipe(
      filter(() => !this.loading()),
      share(),
    );

    tasks$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((tasks) => {
      const found = tasks.find((t) => t.id === this.taskId());
      if (found) this.task.set(found);
    });

    tasks$
      .pipe(
        debounceTime(500),
        filter((tasks) => !tasks.find((t) => t.id === this.taskId())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        const t = this.task();
        this.router.navigate(t ? ['/lists', t.listId] : ['/']);
      });

    effect(() => {
      const t = this.task();
      if (!t) return;
      if (this.form.dirty) return;

      const incoming = {
        title: t.title,
        description: t.description,
        deadline: timestampToDateTime(t.deadline),
      };
      const current = this.form.getRawValue();
      if (this.sameValues(current, incoming)) return;

      this.form.patchValue(incoming);
      this.form.markAsPristine();
    });

    effect(() => {
      const uids = this.memberUids();
      const cache = this.usersCache();
      const missing = uids.filter((id) => !cache.has(id));
      if (missing.length === 0) return;
      void this.loadUsers(missing);
    });
  }

  private sameValues(
    a: { title: string; description: string; deadline: DateTimeValue },
    b: { title: string; description: string; deadline: DateTimeValue },
  ): boolean {
    if (a.title !== b.title || a.description !== b.description) return false;
    const aMs = dateTimeToTimestamp(a.deadline)?.toMillis() ?? null;
    const bMs = dateTimeToTimestamp(b.deadline)?.toMillis() ?? null;
    return aMs === bMs;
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

  protected async save(): Promise<void> {
    const t = this.task();
    if (!t) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.form.pristine || this.saving()) return;

    const values = this.form.getRawValue();
    this.saving.set(true);
    try {
      const changes: { field: 'title' | 'description' | 'deadline' }[] = [];
      if (values.title.trim() !== t.title) changes.push({ field: 'title' });
      if (values.description !== t.description) changes.push({ field: 'description' });
      const nextDeadline = dateTimeToTimestamp(values.deadline);
      const currentDeadline = t.deadline?.toMillis() ?? null;
      const nextDeadlineMs = nextDeadline?.toMillis() ?? null;
      if (nextDeadlineMs !== currentDeadline) changes.push({ field: 'deadline' });

      await this.tasksService.updateTask(t.id, {
        title: values.title.trim(),
        description: values.description,
        deadline: nextDeadline,
      });
      for (const change of changes) {
        this.analytics.trackEvent('task_edited', {
          task_id: t.id,
          field: change.field,
        });
      }
      this.form.markAsPristine();
      this.toasts.success('Сохранено');
    } catch {
      this.toasts.error('Не удалось сохранить изменения');
    } finally {
      this.saving.set(false);
    }
  }

  protected async toggleComplete(): Promise<void> {
    const t = this.task();
    if (!t) return;
    const updated = { ...t, completed: !t.completed };
    this.task.set(updated);
    try {
      await this.tasksService.updateTask(t.id, { completed: updated.completed });
      this.analytics.trackEvent('task_completed', { task_id: t.id });
    } catch {
      this.task.set(t);
      this.toasts.error('Не удалось обновить задачу');
    }
  }

  protected onShare(): void {
    this.menuOpen.set(false);
    const t = this.task();
    if (!t) return;
    this.analytics.trackEvent('task_shared', { method: 'email' });
    this.dialogs.shareTask(t.id, t.title).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  protected onDelete(): void {
    this.menuOpen.set(false);
    const t = this.task();
    if (!t) return;
    this.dialogs
      .confirm({
        title: 'Удалить задачу?',
        message: `Задача <b>«${t.title}»</b> будет удалена без возможности восстановления. Все комментарии и вложения тоже пропадут.`,
        confirmText: 'Удалить',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.tasksService.deleteTask(t.id);
          this.analytics.trackEvent('task_deleted', { task_id: t.id });
          this.toasts.success('Задача удалена');
          await this.router.navigate(['/lists', t.listId]);
        } catch {
          this.toasts.error('Не удалось удалить задачу');
        }
      });
  }
}
