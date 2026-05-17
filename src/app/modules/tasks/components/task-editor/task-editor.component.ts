import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskFormValue } from '../../models/task.model';
import { DeadlinePickerComponent } from '../deadline-picker/deadline-picker.component';

@Component({
  selector: 'app-task-editor',
  imports: [ReactiveFormsModule, DeadlinePickerComponent],
  templateUrl: './task-editor.component.html',
  styleUrl: './task-editor.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskEditorComponent {
  readonly task = input<Partial<Task> | null>(null);

  readonly save = output<TaskFormValue>();
  readonly editorCancel = output<void>();

  protected readonly form = new FormGroup({
    title: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl<string>('', { nonNullable: true }),
    deadline: new FormControl<Date | null>(null),
  });

  constructor() {
    effect(() => {
      const task = this.task();
      this.form.patchValue({
        title: task?.title ?? '',
        description: task?.description ?? '',
        deadline: task?.deadline ? task.deadline.toDate() : null,
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) return;
    this.save.emit(this.form.getRawValue());
    this.form.reset();
  }
}
