import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Comment } from '../../models/comment.model';
import { AuthService } from '../../../auth/services/auth/auth.service';

@Component({
  selector: 'app-comment-item',
  imports: [],
  templateUrl: './comment-item.component.html',
  styleUrl: './comment-item.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentItemComponent {
  private readonly auth = inject(AuthService);

  readonly comment = input.required<Comment>();
  readonly itemDelete = output<void>();

  protected readonly isOwner = computed(
    () => this.auth.currentUser()?.uid === this.comment().authorId,
  );

  protected readonly authorLabel = computed(() => (this.isOwner() ? 'Вы' : 'Пользователь'));
}
