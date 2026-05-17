import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommentsService } from '../../services/comments/comments.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { User } from '../../../auth/models/user.model';
import { Comment } from '../../models/comment.model';
import { CommentItemComponent } from '../comment-item/comment-item.component';
import { CommentInputComponent } from '../comment-input/comment-input.component';
import { ToastService } from '../../../../core/services/toast/toast.service';

@Component({
  selector: 'app-comment-thread',
  imports: [CommentItemComponent, CommentInputComponent],
  templateUrl: './comment-thread.component.html',
  styleUrl: './comment-thread.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentThreadComponent {
  private readonly commentsService = inject(CommentsService);
  private readonly usersService = inject(UsersService);
  private readonly toasts = inject(ToastService);

  readonly taskId = input.required<string>();
  readonly showHeader = input<boolean>(true);

  protected readonly comments = computed<Comment[]>(
    () => this.commentsService.byTaskId().get(this.taskId()) ?? [],
  );

  protected readonly authorsCache = signal<Map<string, User>>(new Map());

  private readonly authorIds = computed<string[]>(() => {
    const ids = new Set<string>();
    for (const c of this.comments()) ids.add(c.authorId);
    return Array.from(ids);
  });

  constructor() {
    effect((onCleanup) => {
      const taskId = this.taskId();
      this.commentsService.loadComments(taskId);
      onCleanup(() => this.commentsService.unloadComments(taskId));
    });

    effect(() => {
      const ids = this.authorIds();
      const cache = this.authorsCache();
      const missing = ids.filter((id) => !cache.has(id));
      if (missing.length === 0) return;
      void this.loadAuthors(missing);
    });
  }

  protected getAuthor(uid: string): User | null {
    return this.authorsCache().get(uid) ?? null;
  }

  private async loadAuthors(uids: string[]): Promise<void> {
    const fetched = await Promise.all(
      uids.map(
        async (id): Promise<[string, User | null]> => [id, await this.usersService.getUser(id)],
      ),
    );
    this.authorsCache.update((prev) => {
      const next = new Map(prev);
      for (const [id, user] of fetched) {
        if (user) next.set(id, user);
      }
      return next;
    });
  }

  protected async deleteComment(commentId: string): Promise<void> {
    try {
      await this.commentsService.deleteComment(this.taskId(), commentId);
    } catch {
      this.toasts.error('Не удалось удалить комментарий');
    }
  }
}
