import { PERSON_NAME_MAX_LENGTH } from '../../../shared/forms/validators';
import { ADMIN_LABELS } from '../../../shared/navigation/admin-menu';

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

export const PROFILE_TEXT = {
  title: ADMIN_LABELS.profile,
  editTitle: 'Editar el perfil',
  edit: 'Editar',
  saved: 'Els canvis s’han desat.',
  loading: 'Carregant el perfil...',
  error: "No s'ha pogut carregar el perfil.",
  account: {
    title: 'Dades del compte',
    name: 'Nom',
    email: 'Correu electrònic',
    role: 'Rol',
  },
  form: {
    dataTitle: 'Dades',
    name: 'Nom',
    submit: 'Desa els canvis',
    sending: 'Desant...',
    cancel: 'Cancel·la',
    passwordChanged: 'La contrasenya sí que s’ha canviat.',
  },
  password: {
    title: 'Canvia la contrasenya',
    current: 'Contrasenya actual',
    new: 'Contrasenya nova',
    confirm: 'Repeteix la contrasenya nova',
  },
} as const;

export const PROFILE_SERVER_ERRORS = {
  badRequest: "No s'ha pogut desar perquè alguna dada no és vàlida. Revisa el formulari.",
  tooMany: "Has fet massa intents. Torna-ho a provar d'aquí a uns minuts.",
  failed: "No s'ha pogut desar. Torna-ho a provar.",
} as const;

export type ProfileServerError = keyof typeof PROFILE_SERVER_ERRORS;

export const PASSWORD_FIELD_SERVER_ERRORS = {
  currentPassword: 'La contrasenya actual no és correcta.',
  newPassword: 'La contrasenya nova ha de ser diferent de l’actual.',
} as const;

export type PasswordFieldServerError = keyof typeof PASSWORD_FIELD_SERVER_ERRORS;

export const SERVER_ERROR_CODES: Record<string, PasswordFieldServerError> = {
  INVALID_CURRENT_PASSWORD: 'currentPassword',
  PASSWORD_UNCHANGED: 'newPassword',
};

export const NAME_FORM_ERRORS: Record<string, Record<string, string>> = {
  name: {
    required: 'Introdueix el teu nom.',
    maxlength: `El nom no pot tenir més de ${PERSON_NAME_MAX_LENGTH} caràcters.`,
  },
};

const PASSWORD_LENGTH_ERROR = `La contrasenya ha de tenir entre ${PASSWORD_MIN_LENGTH} i ${PASSWORD_MAX_LENGTH} caràcters.`;

export const PASSWORD_FORM_ERRORS: Record<string, Record<string, string>> = {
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
