import { ADMIN_LOGO_ALT } from '../../../layouts/admin/admin-menu.constants';
import { EMAIL_LABEL, FORM_ERRORS } from '../../../shared/forms/form-messages.constants';
import { FieldErrorMessages } from '../../../shared/forms/public-form';
export const LOGIN_TEXT = {
  title: 'Iniciar sessió',
  backToPublic: 'Tornar a la web pública',
  email: EMAIL_LABEL,
  password: 'Contrasenya',
  submit: 'Iniciar sessió',
  sending: 'Iniciant la sessió...',
  expired: 'La sessió ha caducat. Torna a iniciar-la.',
  logoAlt: ADMIN_LOGO_ALT,
} as const;

export const LOGIN_SERVER_ERRORS = {
  credentials: 'El correu electrònic o la contrasenya no són correctes.',
  tooMany: FORM_ERRORS.tooManyAttempts,
  failed: "No s'ha pogut iniciar la sessió. Torna-ho a provar.",
} as const;

export type LoginServerError = keyof typeof LOGIN_SERVER_ERRORS;

export const LOGIN_FORM_ERRORS: FieldErrorMessages = {
  email: {
    required: 'Introdueix el correu electrònic.',
    email: 'Introdueix un correu electrònic vàlid.',
    maxlength: FORM_ERRORS.emailMaxLength,
  },
  password: { required: FORM_ERRORS.passwordRequired },
};
