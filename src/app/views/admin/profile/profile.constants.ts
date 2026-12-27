import { PASSWORD_LENGTH_ERROR } from '../../../shared/forms/validators';
import { ADMIN_LABELS } from '../../../layouts/admin/admin-menu.constants';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { EMAIL_LABEL, FORM_ERRORS } from '../../../shared/forms/form-messages.constants';
import { FieldErrorMessages } from '../../../shared/forms/public-form';

export const PROFILE_TEXT = {
  title: ADMIN_LABELS.profile,
  editTitle: 'Editar el perfil',
  edit: 'Editar',
  saved: ADMIN_TEXT.saved,
  loading: 'Carregant el perfil...',
  error: "No s'ha pogut carregar el perfil. Torna-ho a provar.",
  account: {
    title: 'Dades del compte',
    name: 'Nom',
    email: EMAIL_LABEL,
    role: 'Rol',
  },
  form: {
    dataTitle: 'Dades',
    name: 'Nom',
    submit: ADMIN_TEXT.save,
    sending: 'Desant...',
    cancel: ADMIN_TEXT.cancel,
    passwordChanged: "La contrasenya sí que s'ha canviat.",
  },
  password: {
    title: 'Canviar la contrasenya',
    current: 'Contrasenya actual',
    new: 'Contrasenya nova',
    confirm: 'Repeteix la contrasenya nova',
  },
} as const;

export const PROFILE_SERVER_ERRORS = {
  badRequest: "No s'ha pogut desar perquè alguna dada no és vàlida. Revisa el formulari.",
  tooMany: FORM_ERRORS.tooManyAttempts,
  failed: "No s'ha pogut desar. Torna-ho a provar.",
} as const;

export type ProfileServerError = keyof typeof PROFILE_SERVER_ERRORS;

export const PASSWORD_FIELD_SERVER_ERRORS = {
  currentPassword: 'La contrasenya actual no és correcta.',
  newPassword: "La contrasenya nova ha de ser diferent de l'actual.",
} as const;

export type PasswordFieldServerError = keyof typeof PASSWORD_FIELD_SERVER_ERRORS;

export const SERVER_ERROR_CODES: Record<string, PasswordFieldServerError> = {
  INVALID_CURRENT_PASSWORD: 'currentPassword',
  PASSWORD_UNCHANGED: 'newPassword',
};

export const NAME_FORM_ERRORS: FieldErrorMessages = {
  name: {
    required: FORM_ERRORS.nameRequired,
    maxlength: FORM_ERRORS.nameMaxLength,
  },
};

export const PASSWORD_FORM_ERRORS: FieldErrorMessages = {
  currentPassword: { required: 'Introdueix la contrasenya actual.' },
  newPassword: {
    required: 'Introdueix la contrasenya nova.',
    minlength: PASSWORD_LENGTH_ERROR,
    maxlength: PASSWORD_LENGTH_ERROR,
    unchanged: PASSWORD_FIELD_SERVER_ERRORS.newPassword,
  },
  confirmPassword: {
    required: 'Repeteix la contrasenya nova.',
    mismatch: 'Les contrasenyes no coincideixen.',
  },
};
