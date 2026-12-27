import { ADMIN_LABELS } from '../../../layouts/admin/admin-menu.constants';
import { EMAIL_MAX_LENGTH, PASSWORD_LENGTH_ERROR } from '../../../shared/forms/validators';
import { UserAction } from './admin-user.models';
import { withPreposition } from '../../../shared/text/catalan-preposition';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { EMAIL_LABEL, FORM_ERRORS } from '../../../shared/forms/form-messages.constants';
import { FieldErrorMessages } from '../../../shared/forms/public-form';

export const USER_SERVER_ERRORS: Record<string, { message: string; field?: 'email' }> = {
  EMAIL_TAKEN: { message: 'Ja hi ha un usuari amb aquest correu.', field: 'email' },
  LAST_ACTIVE_ADMIN: { message: 'Ha de quedar com a mínim un administrador actiu.' },
  USER_STILL_ACTIVE: { message: "Cal desactivar el compte abans d'eliminar-lo." },
  USER_IN_USE: { message: 'No es pot eliminar: hi ha dades associades a aquest usuari.' },
  CANNOT_CHANGE_OWN_ROLE: { message: 'No pots canviar el teu propi rol.' },
  CANNOT_DEACTIVATE_SELF: { message: 'No pots desactivar el teu propi compte.' },
  CANNOT_DELETE_SELF: { message: 'No pots eliminar el teu propi compte.' },
  CANNOT_RESET_OWN_PASSWORD: {
    message: 'No pots restablir la teva pròpia contrasenya. Canvia-la des de la gestió del perfil.',
  },
};

const STATUS_LABELS = { active: 'Actiu', inactive: 'Inactiu' } as const;

export function userStatus(isActive: boolean): { label: string; modifier: string } {
  return isActive
    ? { label: STATUS_LABELS.active, modifier: 'available' }
    : { label: STATUS_LABELS.inactive, modifier: 'adopted' };
}

export const USER_FIELD_LABELS = {
  name: 'Nom',
  email: EMAIL_LABEL,
  role: 'Rol',
  status: 'Estat',
  lastLogin: 'Últim accés',
} as const;

export const NEVER_LOGGED_IN = 'Mai';

export const USER_ACTION_NOTICES: Record<UserAction, string> = {
  deactivate: 'Compte desactivat',
  reactivate: 'Compte reactivat',
  delete: 'Usuari eliminat',
};

export const USERS_LIST_TEXT = {
  title: ADMIN_LABELS.users,
  subtitle: "Gestiona els comptes i els permisos de l'equip.",
  addUser: 'Afegir usuari',
  tableTitle: "Comptes d'usuari",
  caption: "Comptes d'usuari amb el rol, l'estat i l'últim accés",
  loading: 'Carregant els usuaris...',
  error: "No s'han pogut carregar els usuaris. Torna-ho a provar.",
  empty: 'Encara no hi ha cap usuari.',
  deleted: USER_ACTION_NOTICES.delete,
  gone: 'Aquest usuari ja no existeix.',
} as const;

export const USER_DETAIL_TEXT = {
  loading: "Carregant l'usuari...",
  error: "No s'ha pogut carregar l'usuari. Torna-ho a provar.",
  accountTitle: 'Dades del compte',
  created: 'Usuari creat',
  saved: ADMIN_TEXT.saved,
} as const;

export const USER_FORM_TEXT = {
  headings: {
    create: 'Afegir usuari',
    edit: "Editar l'usuari",
  },
  editHeading: (name: string) => `Editar ${name}`,
  dataTitle: 'Dades',
  password: 'Contrasenya',
  newPassword: 'Contrasenya nova',
  generate: 'Generar una contrasenya',
  generated: 'Contrasenya generada',
  passwordHelp: 'Copia-la abans de desar: no es tornarà a mostrar.',
  passwordFailed: "No s'ha pogut canviar la contrasenya. Torna-ho a provar.",
  dataSaved: "Les dades sí que s'han desat.",
  rolePlaceholder: 'Tria un rol',
  submit: ADMIN_TEXT.save,
  sending: 'Desant...',
  cancel: ADMIN_TEXT.cancel,
} as const;

export const USER_ACTIONS_TEXT = {
  deactivate: 'Desactivar compte',
  reactivate: 'Reactivar compte',
  delete: 'Eliminar compte',
  deactivateConfirm: 'Desactivar',
  deactivating: 'Desactivant...',
  deactivateQuestion: (name: string) =>
    `Vols desactivar el compte ${withPreposition(name)}? No podrà iniciar sessió fins que el reactivis.`,
  deactivateError: "No s'ha pogut desactivar el compte. Torna-ho a provar.",
  reactivateConfirm: 'Reactivar',
  reactivating: 'Reactivant...',
  reactivateQuestion: (name: string) =>
    `Vols reactivar el compte ${withPreposition(name)}? Podrà tornar a iniciar sessió.`,
  reactivateError: "No s'ha pogut reactivar el compte. Torna-ho a provar.",
  deleteQuestion: (name: string) =>
    `Vols eliminar definitivament el compte ${withPreposition(name)}? Aquesta acció no es pot desfer.`,
  deleteError: "No s'ha pogut eliminar el compte. Torna-ho a provar.",
} as const;

export const USER_ACTION_LABELS: Record<UserAction, (name: string) => string> = {
  deactivate: (name) => `${USER_ACTIONS_TEXT.deactivate} ${withPreposition(name)}`,
  reactivate: (name) => `${USER_ACTIONS_TEXT.reactivate} ${withPreposition(name)}`,
  delete: (name) => `${USER_ACTIONS_TEXT.delete} ${withPreposition(name)}`,
};

export const USER_FORM_ERRORS: FieldErrorMessages = {
  name: {
    required: 'Introdueix el nom.',
    maxlength: FORM_ERRORS.nameMaxLength,
  },
  email: {
    required: 'Introdueix el correu.',
    email: FORM_ERRORS.emailInvalid,
    maxlength: `El correu no pot tenir més de ${EMAIL_MAX_LENGTH} caràcters.`,
  },
  role: { required: 'Tria un rol.' },
  password: {
    required: FORM_ERRORS.passwordRequired,
    minlength: PASSWORD_LENGTH_ERROR,
    maxlength: PASSWORD_LENGTH_ERROR,
  },
};
