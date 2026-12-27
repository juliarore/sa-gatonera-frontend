import { EMAIL_MAX_LENGTH, PERSON_NAME_MAX_LENGTH } from './validators';

export const REQUIRED_NOTE = 'Els camps marcats amb * són obligatoris.';
export const EMAIL_LABEL = 'Correu electrònic';

export const FORM_ERRORS = {
  nameRequired: 'Introdueix el teu nom.',
  namePattern: 'El nom només pot contenir lletres, espais, guions, apòstrofs i punts.',
  nameMaxLength: `El nom no pot tenir més de ${PERSON_NAME_MAX_LENGTH} caràcters.`,
  emailInvalid: 'Introdueix un correu electrònic vàlid (p. ex. nom@exemple.com).',
  emailMaxLength: `El correu electrònic no pot tenir més de ${EMAIL_MAX_LENGTH} caràcters.`,
  passwordRequired: 'Introdueix la contrasenya.',
  tooManyAttempts: "Has fet massa intents. Torna-ho a provar d'aquí a uns minuts.",
} as const;
