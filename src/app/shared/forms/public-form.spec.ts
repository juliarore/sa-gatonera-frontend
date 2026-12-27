import { FormControl, Validators } from '@angular/forms';
import { PERSON_FIELD_ERRORS, visibleFieldErrors } from './public-form';
import { email, maxTrimmedLength, requiredText } from './validators';

describe('visibleFieldErrors', () => {
  const emailControl = (value: string) =>
    new FormControl(value, [requiredText, email, maxTrimmedLength(20)]);

  const messageFor = (value: string, attempted = true) =>
    visibleFieldErrors({ email: emailControl(value) }, PERSON_FIELD_ERRORS, attempted)['email'];

  it('shows nothing before the field is touched or the form is sent', () => {
    expect(messageFor('', false)).toBeUndefined();
  });

  it('shows the error of a touched field before the form is sent', () => {
    const control = emailControl('');
    control.markAsTouched();

    expect(visibleFieldErrors({ email: control }, PERSON_FIELD_ERRORS, false)).toEqual({
      email: PERSON_FIELD_ERRORS.email.required,
    });
  });

  it.each([
    ['', PERSON_FIELD_ERRORS.email.required],
    ['julia', PERSON_FIELD_ERRORS.email.email],
    ['julia.romero@example.com', PERSON_FIELD_ERRORS.email.maxlength],
  ])('explains what is wrong with "%s"', (value, message) => {
    expect(messageFor(value)).toBe(message);
  });

  it('falls back to the required message for an error without its own text', () => {
    const control = new FormControl(false, Validators.requiredTrue);
    const messages = { privacy: { required: 'Accepta la política.' } };
    control.setErrors({ unknown: true });

    expect(visibleFieldErrors({ privacy: control }, messages, true)).toEqual({
      privacy: messages.privacy.required,
    });
  });

  it('lists the invalid fields in the order of the form', () => {
    const controls = {
      firstName: new FormControl('', requiredText),
      lastName: new FormControl('Romero', requiredText),
      email: new FormControl('', requiredText),
    };

    expect(Object.keys(visibleFieldErrors(controls, PERSON_FIELD_ERRORS, true))).toEqual([
      'firstName',
      'email',
    ]);
  });
});
