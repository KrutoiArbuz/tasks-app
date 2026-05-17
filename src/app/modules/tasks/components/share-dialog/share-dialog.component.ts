import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasksService } from '../../services/tasks/tasks.service';
import { ListsService } from '../../../lists/services/lists/lists.service';

@Component({
  selector: 'app-share-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './share-dialog.component.html',
  styleUrl: './share-dialog.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareDialogComponent {
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);

  readonly taskId = input<string | null>(null);
  readonly listId = input<string | null>(null);
  readonly dialogClose = output<void>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal(false);

  protected readonly form = new FormGroup({
    email: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  protected async share(): Promise<void> {
    if (this.form.invalid || this.loading()) return;

    const taskId = this.taskId();
    const listId = this.listId();

    if (!taskId && !listId) {
      this.error.set('Не указан объект для шаринга');
      return;
    }

    const { email } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.success.set(false);

    try {
      if (taskId) {
        await this.tasksService.shareTask(taskId, email);
      } else if (listId) {
        await this.listsService.shareList(listId, email);
      }

      this.success.set(true);
      this.form.reset();
    } catch (err) {
      this.error.set(
        err instanceof Error ? err.message : 'Не удалось поделиться. Попробуйте ещё раз.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
