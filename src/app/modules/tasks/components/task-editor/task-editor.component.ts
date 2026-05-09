import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskFormValue } from '../../models/task.model';
import { toDatetimeLocal } from '../../../../shared/utils/date';

@Component({
  selector: 'app-task-editor',
  imports: [ReactiveFormsModule],
  templateUrl: './task-editor.component.html',
  styleUrl: './task-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskEditorComponent {
  readonly task = input<Partial<Task> | null>(null);

  readonly save = output<TaskFormValue>();
  readonly editorCancel = output<void>();

  readonly form = new FormGroup({
    title: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl<string>('', { nonNullable: true }),
    deadline: new FormControl<string | null>(null),
  });

  constructor() {
    effect(() => {
      const task = this.task();
      this.form.patchValue({
        title: task?.title ?? '',
        description: task?.description ?? '',
        deadline: toDatetimeLocal(task?.deadline?.toDate() ?? null),
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) return;
    const { title, description, deadline } = this.form.getRawValue();
    this.save.emit({ title, description, deadline: deadline ? new Date(deadline) : null });
    this.form.reset();
  }
}
