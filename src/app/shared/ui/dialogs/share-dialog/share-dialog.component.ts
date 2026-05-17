import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import {
  TuiButton,
  type TuiDialogContext,
  TuiError,
  TuiInput,
  TuiLabel,
  TuiTextfield,
} from '@taiga-ui/core';
import { injectContext } from '@taiga-ui/polymorpheus';
import { TasksService } from '../../../../modules/tasks/services/tasks/tasks.service';
import { ListsService } from '../../../../modules/lists/services/lists/lists.service';
import { UsersService } from '../../../../modules/auth/services/users/users.service';
import { AuthService } from '../../../../modules/auth/services/auth/auth.service';
import { User } from '../../../../modules/auth/models/user.model';
import { getControlError } from '../../../utils/form-errors';
import { mapFirebaseError } from '../../../utils/firebase-errors';
import { UserAvatarComponent } from '../../user-avatar/user-avatar.component';

export interface ShareDialogData {
  readonly kind: 'list' | 'task';
  readonly id: string;
  readonly title: string;
}

@Component({
  selector: 'app-share-dialog',
  imports: [
    ReactiveFormsModule,
    TuiAutoFocus,
    TuiButton,
    TuiError,
    TuiInput,
    TuiLabel,
    TuiTextfield,
    UserAvatarComponent,
  ],
  templateUrl: './share-dialog.component.html',
  styleUrl: './share-dialog.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareDialogComponent {
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);

  protected readonly context = injectContext<TuiDialogContext<void, ShareDialogData>>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal(false);

  protected readonly emailControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });

  protected readonly controlError = getControlError;

  private readonly memberUids = computed<string[]>(() => {
    const { kind, id } = this.context.data;
    const entity =
      kind === 'list'
        ? this.listsService.lists().find((l) => l.id === id)
        : this.tasksService.tasks().find((t) => t.id === id);
    if (!entity) return [];
    return [entity.ownerId, ...entity.sharedWith].filter(
      (uid, idx, arr) => arr.indexOf(uid) === idx,
    );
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
        isMe,
        isOwner: uid === this.memberUids()[0],
        displayName: isMe ? 'Вы' : user?.displayName?.trim() || user?.email || '…',
        email: user?.email ?? '',
        photoURL: user?.photoURL ?? '',
      };
    });
  });

  constructor() {
    effect(() => {
      const uids = this.memberUids();
      const cache = this.usersCache();
      const missing = uids.filter((uid) => !cache.has(uid));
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

  protected async invite(): Promise<void> {
    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(false);
    try {
      const email = this.emailControl.value;
      const { kind, id } = this.context.data;
      if (kind === 'list') {
        await this.listsService.shareList(id, email);
      } else {
        await this.tasksService.shareTask(id, email);
      }
      this.success.set(true);
      this.emailControl.reset();
      this.emailControl.markAsUntouched();
    } catch (err) {
      this.error.set(mapFirebaseError(err));
    } finally {
      this.loading.set(false);
    }
  }

  protected close(): void {
    this.context.$implicit.complete();
  }
}
