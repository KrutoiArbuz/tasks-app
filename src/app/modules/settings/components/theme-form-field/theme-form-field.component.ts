import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Theme } from '../../../../core/services/ui/ui.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-theme-form-field',
  imports: [ReactiveFormsModule],
  templateUrl: './theme-form-field.component.html',
  styleUrl: './theme-form-field.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeFormFieldComponent {
  readonly control = input.required<FormControl<Theme>>();
}
