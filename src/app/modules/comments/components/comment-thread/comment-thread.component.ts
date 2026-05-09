import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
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

  protected readonly comments = toSignal(
    toObservable(this.taskId).pipe(switchMap((id) => this.commentsService.subscribeToComments(id))),
    { initialValue: new Array<Comment>() },
  );

  protected async deleteComment(commentId: string): Promise<void> {
    await this.commentsService.deleteComment(this.taskId(), commentId);
  }
}
