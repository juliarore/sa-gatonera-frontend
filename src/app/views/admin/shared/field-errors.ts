import { AbstractControl } from '@angular/forms';
import { FieldErrorMessages } from '../../../shared/forms/public-form';

export function collectFieldErrors(
  controls: Record<string, AbstractControl>,
  attempted: boolean,
  messages: FieldErrorMessages,
  group?: AbstractControl,
  groupErrorFields: Record<string, string> = {},
): Partial<Record<string, string>> {
  const errors: Partial<Record<string, string>> = {};
  for (const [name, control] of Object.entries(controls)) {
    const groupError = groupErrorFields[name];
    const keys = [
      ...Object.keys(control.errors ?? {}),
      ...(group && groupError && group.hasError(groupError) ? [groupError] : []),
    ];
    const key = keys.find((error) => messages[name]?.[error]);
    if (keys.length && (control.touched || attempted)) {
      errors[name] = key ? messages[name][key] : (messages[name]?.['required'] ?? '');
    }
  }
  return errors;
}
