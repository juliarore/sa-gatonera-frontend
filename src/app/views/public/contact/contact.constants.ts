import {
  FieldErrorMessages,
  MESSAGE_MAX_LENGTH_ERROR,
  PERSON_FIELD_ERRORS,
  PUBLIC_FORM_TEXT,
} from '../../../shared/forms/public-form';

export const CONTACT_PAGE_TEXT = {
  title: 'Contacta amb nosaltres',
  description:
    'Escriu a Sa Gatonera per resoldre dubtes sobre adopció, acollida, voluntariat, fer-te soci o sòcia, col·laboracions o qualsevol altra consulta.',
  intro:
    "Escriu-nos si tens dubtes sobre l'adopció o l'acollida d'un gat, si vols col·laborar amb nosaltres o per a qualsevol altra consulta.",
  channelsIntro: 'També ens pots contactar a través de:',
  socialName: (label: string, handle: string) => `${label} (${handle})`,
  photoAlt: 'Dos gatets, un de negre i un de tigrat, tombats sobre una manta rosa.',
} as const;

export const CONTACT_FORM_TEXT = {
  ...PUBLIC_FORM_TEXT,
  title: "Envia'ns un missatge",
  subject: 'Motiu de la consulta',
  subjectPlaceholder: 'Tria un motiu',
  submit: 'Envia el missatge',
  successTitle: 'Missatge enviat correctament.',
  successText: 'Hem rebut el teu missatge i et respondrem el més aviat possible. Moltes gràcies.',
  invalid: "Hi ha camps que el servidor no ha acceptat. Revisa'ls i torna-ho a provar.",
  tooMany:
    'Has enviat massa missatges en poc temps. Espera una estona abans de tornar-ho a provar. El que has escrit es conserva.',
  failed:
    "No s'ha pogut enviar el missatge per un problema de connexió o del servidor. El que has escrit es conserva: torna-ho a provar.",
} as const;

const SERVER_FIELD_ERROR = "Revisa aquest camp: el servidor no l'ha acceptat.";

export const CONTACT_FORM_ERRORS: FieldErrorMessages = {
  firstName: { ...PERSON_FIELD_ERRORS.firstName, server: SERVER_FIELD_ERROR },
  lastName: {
    personName: PERSON_FIELD_ERRORS.lastName.personName,
    maxlength: PERSON_FIELD_ERRORS.lastName.maxlength,
    server: SERVER_FIELD_ERROR,
  },
  email: { ...PERSON_FIELD_ERRORS.email, server: SERVER_FIELD_ERROR },
  subject: { required: 'Tria el motiu de la consulta.', server: SERVER_FIELD_ERROR },
  message: {
    required: 'Escriu el teu missatge.',
    maxlength: MESSAGE_MAX_LENGTH_ERROR,
    server: SERVER_FIELD_ERROR,
  },
  privacyAccepted: {
    required: "Has d'acceptar la política de privacitat per enviar el missatge.",
    server: SERVER_FIELD_ERROR,
  },
};
