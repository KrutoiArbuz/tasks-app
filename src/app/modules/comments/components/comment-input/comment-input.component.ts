import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiButton, TuiInput, TuiTextfield } from '@taiga-ui/core';
import { CommentsService } from '../../services/comments/comments.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { AnalyticsService } from '../../../../core/services/analytics/analytics.service';

@Component({
  selector: 'app-comment-input',
  imports: [ReactiveFormsModule, TuiButton, TuiInput, TuiTextfield],
  templateUrl: './comment-input.component.html',
  styleUrl: './comment-input.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentInputComponent {
  private readonly commentsService = inject(CommentsService);
  private readonly toasts = inject(ToastService);
  private readonly analytics = inject(AnalyticsService);

  readonly taskId = input.required<string>();
  protected readonly loading = signal(false);

  protected readonly textControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  protected async submit(): Promise<void> {
    if (this.textControl.invalid || this.loading()) return;
    const text = this.textControl.value.trim();
    if (!text) return;
    this.loading.set(true);
    try {
      await this.commentsService.addComment(this.taskId(), text);
      this.analytics.trackEvent('comment_added', {
        task_id: this.taskId(),
      });
      this.textControl.reset();
    } catch {
      this.toasts.error('Не удалось отправить комментарий');
    } finally {
      this.loading.set(false);
    }
  }
}
