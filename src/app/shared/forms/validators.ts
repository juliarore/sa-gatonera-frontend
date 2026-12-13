import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const PERSON_NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;
export const MESSAGE_MAX_LENGTH = 2000;
export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_LENGTH_ERROR = `La contrasenya ha de tenir entre ${PASSWORD_MIN_LENGTH} i ${PASSWORD_MAX_LENGTH} caràcters.`;

const NAME_PATTERN = /^[\p{L}][\p{L}\s.'’-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
const PHONE_PATTERN = /^\+?\d(?:[\s-]?\d){8,14}$/;
const POSTAL_CODE_PATTERN = /^\d{5}$/;

function trimmed(control: AbstractControl): string {
  return ((control.value as string | null) ?? '').trim();
}

function matching(pattern: RegExp, key: string): ValidatorFn {
  return (control) => {
    const value = trimmed(control);
    return value === '' || pattern.test(value) ? null : { [key]: true };
  };
}

export function requiredText(control: AbstractControl): ValidationErrors | null {
  return trimmed(control) === '' ? { required: true } : null;
}

export function maxTrimmedLength(max: number): ValidatorFn {
  return (control) => (trimmed(control).length > max ? { maxlength: { max } } : null);
}

export const personName = matching(NAME_PATTERN, 'personName');
export const email = matching(EMAIL_PATTERN, 'email');
export const phone = matching(PHONE_PATTERN, 'phone');
export const postalCode = matching(POSTAL_CODE_PATTERN, 'postalCode');
