import { Injector, WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroup } from '@angular/forms';
import { NEW_TAB_NOTICE } from '../text/ui-text.constants';
import { REQUIRED_NOTE, EMAIL_LABEL, FORM_ERRORS } from './form-messages.constants';
import { PERSON_NAME_MAX_LENGTH } from './validators';
import { focusAfterRender } from '../../core/focus-heading';

export type FieldErrorMessages = Record<string, Record<string, string>>;

export const PUBLIC_FORM_TEXT = {
  requiredNote: REQUIRED_NOTE,
  firstName: 'Nom',
  lastName: 'Cognoms',
  email: EMAIL_LABEL,
  message: 'Missatge',
  sending: 'Enviant...',
  retry: 'Tornar a enviar',
} as const;

export const PRIVACY_CONSENT_TEXT = {
  before: 'He llegit i accepto la ',
  link: 'política de privacitat',
  newTab: NEW_TAB_NOTICE,
} as const;

export const PERSON_FIELD_ERRORS = {
  firstName: {
    required: FORM_ERRORS.nameRequired,
    personName: FORM_ERRORS.namePattern,
    maxlength: FORM_ERRORS.nameMaxLength,
  },
  lastName: {
    required: 'Introdueix els teus cognoms.',
    personName: 'Els cognoms només poden contenir lletres, espais, guions, apòstrofs i punts.',
    maxlength: `Els cognoms no poden tenir més de ${PERSON_NAME_MAX_LENGTH} caràcters.`,
  },
  email: {
    required: 'Introdueix el teu correu electrònic.',
    email: FORM_ERRORS.emailInvalid,
    maxlength: FORM_ERRORS.emailMaxLength,
  },
} as const;

export const MESSAGE_MAX_LENGTH_ERROR = 'El missatge no pot tenir més de 2.000 caràcters.';

function fieldError(messages: FieldErrorMessages, name: string, control: AbstractControl): string {
  const fieldMessages = messages[name] ?? {};
  const key = Object.keys(control.errors ?? {}).find((error) => fieldMessages[error]);
  return key ? fieldMessages[key] : (fieldMessages['required'] ?? '');
}

export function visibleFieldErrors(
  controls: Record<string, AbstractControl>,
  messages: FieldErrorMessages,
  attempted: boolean,
): Partial<Record<string, string>> {
  const errors: Partial<Record<string, string>> = {};
  for (const [name, control] of Object.entries(controls)) {
    if (control.invalid && (control.touched || attempted)) {
      errors[name] = fieldError(messages, name, control);
    }
  }
  return errors;
}

interface SubmissionState {
  sending: WritableSignal<boolean>;
  attempted: WritableSignal<boolean>;
  succeeded: WritableSignal<boolean>;
}

export function clearSuccessOnChange(form: FormGroup, succeeded: WritableSignal<boolean>): void {
  form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => succeeded.set(false));
}

export function completeSubmission<T extends FormGroup>(
  state: SubmissionState,
  form: T,
  injector: Injector,
  successAlert: () => HTMLElement | undefined,
  resetValue?: Parameters<T['reset']>[0],
): void {
  state.sending.set(false);
  state.attempted.set(false);
  form.reset(resetValue);
  state.succeeded.set(true);
  focusAfterRender(injector, successAlert);
}
