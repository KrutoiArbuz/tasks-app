import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { TuiMessage } from '@taiga-ui/kit';
import { Comment } from '../../models/comment.model';
import { User } from '../../../auth/models/user.model';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UserAvatarComponent } from '../../../../shared/ui/user-avatar/user-avatar.component';

@Component({
  selector: 'app-comment-item',
  imports: [TuiMessage, TuiButton, UserAvatarComponent],
  templateUrl: './comment-item.component.html',
  styleUrl: './comment-item.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentItemComponent {
  private readonly auth = inject(AuthService);

  readonly comment = input.required<Comment>();
  readonly author = input<User | null>(null);
  readonly itemDelete = output<void>();

  protected readonly isOwner = computed(
    () => this.auth.currentUser()?.uid === this.comment().authorId,
  );

  protected readonly authorName = computed(() => {
    if (this.isOwner()) return 'Я';
    const user = this.author();
    return user?.displayName?.trim() || user?.email || 'Пользователь';
  });

  protected readonly authorPhoto = computed(() => this.author()?.photoURL ?? '');

  protected readonly timeLabel = computed(() => {
    const ts = this.comment().createdAt;
    if (!ts) return '';
    const date = ts.toDate();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });
}
