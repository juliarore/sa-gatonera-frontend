import { FormControl, ValidatorFn } from '@angular/forms';
import { email, maxTrimmedLength, personName, phone, postalCode, requiredText } from './validators';
import { EXAMPLE_USER } from '../../testing/example-users.testing';

const errors = (validator: ValidatorFn, value: string | null) => validator(new FormControl(value));

describe('form validators', () => {
  it.each(['612345678', '+34 612 345 678', '612-345-678', ' 612345678 ', '123456789012345'])(
    'accepts the phone %s',
    (value) => {
      expect(errors(phone, value)).toBeNull();
    },
  );

  it.each(['61234567', '1234567890123456', '612 34a 678', '612  345 678', '34+612345678'])(
    'rejects the phone %s',
    (value) => {
      expect(errors(phone, value)).toEqual({ phone: true });
    },
  );

  it.each(['17300', ' 08001 '])('accepts the postal code %s', (value) => {
    expect(errors(postalCode, value)).toBeNull();
  });

  it.each(['1730', '173000', '17 300', '1730A'])('rejects the postal code %s', (value) => {
    expect(errors(postalCode, value)).toEqual({ postalCode: true });
  });

  it.each([EXAMPLE_USER.email, ` ${EXAMPLE_USER.email} `, 'julia+gats@mail.example.cat'])(
    'accepts the email %s',
    (value) => {
      expect(errors(email, value)).toBeNull();
    },
  );

  it.each([
    'julia',
    'julia@example',
    'julia@.com',
    'julia@example..com',
    'julia@example.c',
    'ju lia@example.com',
    'julia@@example.com',
  ])('rejects the email %s', (value) => {
    expect(errors(email, value)).toEqual({ email: true });
  });

  it.skip.each(['julia..r@example.com', 'julia.@example.com', 'julia@exa_mple.com'])(
    'rejects the email %s that the API would reject',
    (value) => {
      expect(errors(email, value)).toEqual({ email: true });
    },
  );

  it.each([EXAMPLE_USER.name, "Maria del Mar O'Connor-Puig", 'Núria M. Lluís', 'D’Arcy'])(
    'accepts the name %s',
    (value) => {
      expect(errors(personName, value)).toBeNull();
    },
  );

  it.each(['Julia2', '-Julia', 'Julia_R', '<Julia>'])('rejects the name %s', (value) => {
    expect(errors(personName, value)).toEqual({ personName: true });
  });

  it.each([null, '', '   '])('requires a text instead of %j', (value) => {
    expect(errors(requiredText, value)).toEqual({ required: true });
  });

  it('leaves the empty value to the required check', () => {
    for (const validator of [email, phone, postalCode, personName]) {
      expect(errors(validator, '  ')).toBeNull();
    }
  });

  it('measures the length without the surrounding spaces', () => {
    const max = maxTrimmedLength(5);

    expect(errors(max, '  12345  ')).toBeNull();
    expect(errors(max, '123456')).toEqual({ maxlength: { max: 5 } });
  });
});
