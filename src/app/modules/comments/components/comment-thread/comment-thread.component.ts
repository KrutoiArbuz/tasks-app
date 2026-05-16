import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { CommentsService } from '../../services/comments/comments.service';
import { Comment } from '../../models/comment.model';
import { CommentItemComponent } from '../comment-item/comment-item.component';
import { CommentInputComponent } from '../comment-input/comment-input.component';

@Component({
  selector: 'app-comment-thread',
  imports: [CommentItemComponent, CommentInputComponent],
  templateUrl: './comment-thread.component.html',
  styleUrl: './comment-thread.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentThreadComponent {
  private readonly commentsService = inject(CommentsService);

  readonly taskId = input.required<string>();

  protected readonly comments = computed<Comment[]>(
    () => this.commentsService.byTaskId().get(this.taskId()) ?? [],
  );

  constructor() {
    effect((onCleanup) => {
      const taskId = this.taskId();
      this.commentsService.loadComments(taskId);
      onCleanup(() => this.commentsService.unloadComments(taskId));
    });
  }

  protected async deleteComment(commentId: string): Promise<void> {
    try {
      await this.commentsService.deleteComment(this.taskId(), commentId);
    } catch (err) {
      console.error('[CommentThread] deleteComment error:', err);
    }
  }
}
