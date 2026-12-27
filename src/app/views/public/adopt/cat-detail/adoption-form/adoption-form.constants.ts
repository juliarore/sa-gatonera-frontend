import { SAFETY_QUESTIONS } from '../../../../../shared/adoption/adoption-questions.constants';
import { ProtectionsWillingness } from '../../../../../shared/adoption/adoption-request.models';
import {
  FieldErrorMessages,
  MESSAGE_MAX_LENGTH_ERROR,
  PERSON_FIELD_ERRORS,
  PUBLIC_FORM_TEXT,
} from '../../../../../shared/forms/public-form';

export const TOWN_MAX_LENGTH = 100;
export const DETAILS_MAX_LENGTH = 1000;

export const YES_NO_OPTIONS = [
  { value: true, label: 'Sí', suffix: 'yes' },
  { value: false, label: 'No', suffix: 'no' },
] as const;

export const WILLINGNESS_OPTIONS: readonly { value: ProtectionsWillingness; label: string }[] = [
  { value: 'yes', label: 'Sí' },
  { value: 'no', label: 'No' },
  {
    value: 'wants_advice',
    label: "Vull rebre assessorament sobre opcions d'instal·lació eficaces",
  },
];

export const ADOPTION_FORM_TEXT = {
  ...PUBLIC_FORM_TEXT,
  title: "Formulari d'adopció",
  intro: 'Omple aquest formulari i ens posarem en contacte amb tu.',
  personalTitle: 'Les teves dades',
  phone: 'Telèfon',
  postalCode: 'Codi postal',
  town: 'Població',
  homeTitle: 'La teva llar',
  safetyTitle: "Seguretat a l'habitatge",
  safetyNoteLabel: 'Nota informativa:',
  safetyNote:
    'Per a la nostra associació, la protecció dels habitatges i, en conseqüència, la seguretat dels gats és un aspecte de màxima prioritat. Els felins són animals àgils i curiosos per naturalesa; les caigudes o fugides fortuïtes a través de finestres o balcons representen un dels principals riscos per a la seva salut. Per aquest motiu, cal assegurar les vies de sortida.',
  windowProtections: SAFETY_QUESTIONS.windowProtections,
  willingToInstall: SAFETY_QUESTIONS.willingToInstall,
  submit: 'Enviar sol·licitud',
  successTitle: 'Sol·licitud enviada correctament.',
  successText: 'Ens posarem en contacte amb tu el més aviat possible. Moltes gràcies.',
  unavailable: "Aquest gat ja no està disponible per a l'adopció.",
  unavailableLink: 'Veure els gats en adopció',
  failed:
    "No s'ha pogut enviar la sol·licitud. El que has escrit es conserva: torna-ho a provar d'aquí a una estona.",
} as const;

export const ADOPTION_FORM_ERRORS: FieldErrorMessages = {
  ...PERSON_FIELD_ERRORS,
  phone: {
    required: 'Introdueix el teu telèfon.',
    phone:
      'Introdueix un telèfon vàlid que tingui entre 9 i 15 xifres (pots afegir el prefix amb +).',
  },
  postalCode: {
    required: 'Introdueix el codi postal.',
    postalCode: 'El codi postal ha de tenir 5 xifres.',
  },
  town: {
    required: 'Introdueix la població.',
    maxlength: 'La població no pot tenir més de 100 caràcters.',
  },
  hasOtherAnimals: { required: 'Indica si hi conviuen altres animals.' },
  otherAnimalsDetails: {
    required: "Indica l'espècie, l'edat i si estan esterilitzats.",
    maxlength: 'La informació sobre els altres animals no pot tenir més de 1.000 caràcters.',
  },
  hasChildren: { required: 'Indica si hi ha nens a casa.' },
  childrenDetails: {
    required: 'Indica les edats dels nens.',
    maxlength: 'Les edats dels nens no poden tenir més de 1.000 caràcters.',
  },
  hasAllergies: { required: 'Indica si algun membre de la família té al·lèrgia als animals.' },
  familyAgrees: {
    required: "Indica si tots els membres de la família estan d'acord amb l'adopció.",
  },
  hasCatExperience: { required: 'Indica si tens experiència prèvia amb gats.' },
  hasWindowProtections: { required: "Indica si l'habitatge disposa de proteccions." },
  willingToInstallProtections: {
    required: 'Indica si estaries disposat o disposada a instal·lar les proteccions.',
  },
  message: { maxlength: MESSAGE_MAX_LENGTH_ERROR },
  privacyAccepted: {
    required: "Has d'acceptar la política de privacitat per enviar la sol·licitud.",
  },
};
