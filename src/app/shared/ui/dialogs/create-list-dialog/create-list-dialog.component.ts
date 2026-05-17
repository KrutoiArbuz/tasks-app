import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { TuiButton, type TuiDialogContext, TuiInput, TuiLabel, TuiTextfield } from '@taiga-ui/core';
import { injectContext } from '@taiga-ui/polymorpheus';

export interface CreateListResult {
  readonly title: string;
  readonly color: string;
}

const COLORS: readonly string[] = ['#FF6633', '#3FB68B', '#526ED3', '#9B6EF7', '#F5B800'];

@Component({
  selector: 'app-create-list-dialog',
  imports: [ReactiveFormsModule, TuiButton, TuiTextfield, TuiInput, TuiLabel, TuiAutoFocus],
  templateUrl: './create-list-dialog.component.html',
  styleUrl: './create-list-dialog.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateListDialogComponent {
  protected readonly context = injectContext<TuiDialogContext<CreateListResult>>();

  protected readonly colors = COLORS;
  protected readonly selectedColor = signal<string>(COLORS[0]);

  protected readonly form = new FormGroup({
    title: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected selectColor(color: string): void {
    this.selectedColor.set(color);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.context.completeWith({
      title: this.form.controls.title.value.trim(),
      color: this.selectedColor(),
    });
  }

  protected cancel(): void {
    this.context.$implicit.complete();
  }
}
