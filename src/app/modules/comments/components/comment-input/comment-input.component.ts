import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentsService } from '../../services/comments/comments.service';

@Component({
  selector: 'app-comment-input',
  imports: [ReactiveFormsModule],
  templateUrl: './comment-input.component.html',
  styleUrl: './comment-input.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentInputComponent {
  private readonly commentsService = inject(CommentsService);

  readonly taskId = input.required<string>();
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = new FormGroup({
    text: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid || this.loading()) return;

    const { text } = this.form.getRawValue();
    this.loading.set(true);

    this.error.set(null);
    try {
      await this.commentsService.addComment(this.taskId(), text);
      this.form.reset();
    } catch {
      this.error.set('Не удалось отправить комментарий. Попробуйте ещё раз.');
    } finally {
      this.loading.set(false);
    }
  }
}
