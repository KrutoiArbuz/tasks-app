import { AbstractControl } from '@angular/forms';

const ERROR_MESSAGES: Record<string, string> = {
  required: 'Обязательное поле',
  email: 'Некорректный email',
  minlength: 'Слишком короткое значение',
  maxlength: 'Слишком длинное значение',
  min: 'Значение слишком мало',
  max: 'Значение слишком велико',
};

export function getControlError(control: AbstractControl | null): string | null {
  if (!control?.errors || control.pristine) return null;
  const firstKey = Object.keys(control.errors)[0];
  return ERROR_MESSAGES[firstKey] ?? 'Ошибка валидации';
}
