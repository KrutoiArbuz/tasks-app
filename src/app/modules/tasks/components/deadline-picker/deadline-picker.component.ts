import { ChangeDetectionStrategy, Component, forwardRef, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-deadline-picker',
  imports: [FormsModule],
  templateUrl: './deadline-picker.component.html',
  styleUrl: './deadline-picker.component.less',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DeadlinePickerComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeadlinePickerComponent implements ControlValueAccessor {
  protected readonly value = signal<string>('');
  protected readonly disabled = signal(false);

  private onChange: (value: Date | null) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(value: Date | null): void {
    if (!value) {
      this.value.set('');
      return;
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    const local = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
    this.value.set(local);
  }

  protected handleChange(raw: string): void {
    this.value.set(raw);
    this.onChange(raw ? new Date(raw) : null);
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
