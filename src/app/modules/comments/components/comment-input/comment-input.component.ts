import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentsService } from '../../services/comments/comments.service';

@Component({
  selector: 'app-comment-input',
  imports: [ReactiveFormsModule],
  templateUrl: './comment-input.component.html',
  styleUrl: './comment-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentInputComponent {
  private readonly commentsService = inject(CommentsService);

  readonly taskId = input.required<string>();
  readonly loading = signal(false);

  readonly form = new FormGroup({
    text: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid || this.loading()) return;

    const { text } = this.form.getRawValue();
    this.loading.set(true);

    try {
      await this.commentsService.addComment(this.taskId(), text);
      this.form.reset();
    } finally {
      this.loading.set(false);
    }
  }
}
