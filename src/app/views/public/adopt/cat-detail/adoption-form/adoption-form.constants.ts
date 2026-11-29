import { ProtectionsWillingness } from './adoption-request.models';

export const TOWN_MAX_LENGTH = 100;
export const DETAILS_MAX_LENGTH = 1000;

interface HomeQuestion {
  name: 'hasOtherAnimals' | 'hasChildren' | 'hasAllergies' | 'familyAgrees' | 'hasCatExperience';
  legend: string;
  details?: { name: 'otherAnimalsDetails' | 'childrenDetails'; label: string };
}

export const HOME_QUESTIONS: readonly HomeQuestion[] = [
  {
    name: 'hasOtherAnimals',
    legend: 'Actualment, hi conviuen altres animals al domicili?',
    details: {
      name: 'otherAnimalsDetails',
      label: "Indica'n l'espècie, l'edat i si estan esterilitzats.",
    },
  },
  {
    name: 'hasChildren',
    legend: "Hi ha nens a l'habitatge?",
    details: { name: 'childrenDetails', label: "Indica'n les edats." },
  },
  {
    name: 'hasAllergies',
    legend: 'Hi ha algun membre de la família amb al·lèrgia als animals?',
  },
  {
    name: 'familyAgrees',
    legend: "Tots els membres de la família estan d'acord amb l'adopció?",
  },
  {
    name: 'hasCatExperience',
    legend: 'Tens experiència prèvia amb gats?',
  },
];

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
  title: "Qüestionari d'adopció",
  intro: 'Omple aquest formulari i ens posarem en contacte amb tu.',
  requiredNote: 'Els camps marcats amb * són obligatoris.',
  personalTitle: 'Les teves dades',
  firstName: 'Nom',
  lastName: 'Cognoms',
  email: 'Correu electrònic',
  phone: 'Telèfon',
  postalCode: 'Codi postal',
  town: 'Població',
  homeTitle: 'La teva llar',
  safetyTitle: "Seguretat a l'habitatge",
  safetyNoteLabel: 'Nota informativa:',
  safetyNote:
    'Per a la nostra associació, la protecció dels habitatges i, en conseqüència, la seguretat dels gats és un aspecte de màxima prioritat. Els felins són animals àgils i curiosos per naturalesa; les caigudes o fugides fortuïtes a través de finestres o balcons representen un dels principals riscos per a la seva salut. Per aquest motiu, cal assegurar les vies de sortida.',
  windowProtections:
    "L'habitatge disposa d'elements de protecció a finestres, balcons, terrasses o zones exteriors per evitar accidents o fugides? (xarxes de seguretat, mosquiteres reforçades, tancaments, etc.)",
  willingToInstall:
    "Estaries disposat/da a instal·lar les proteccions abans de formalitzar l'arribada del gat?",
  message: 'Missatge',
  privacyBefore: 'He llegit i accepto la ',
  privacyLink: 'política de privacitat',
  newTab: " (s'obre en una pestanya nova)",
  submit: 'Enviar sol·licitud',
  sending: 'Enviant...',
  successTitle: 'Sol·licitud enviada correctament.',
  successText: 'Ens posarem en contacte amb tu el més aviat possible. Moltes gràcies.',
  unavailable: "Aquest gat ja no està disponible per a l'adopció.",
  unavailableLink: 'Veure els gats en adopció',
  failed:
    "No s'ha pogut enviar la sol·licitud. Les dades que has escrit es conserven: torna-ho a provar d'aquí a una estona.",
  retry: 'Tornar a enviar',
} as const;

export const ADOPTION_FORM_ERRORS: Record<string, Record<string, string>> = {
  firstName: {
    required: 'Introdueix el teu nom.',
    personName: 'El nom només pot contenir lletres, espais, guions, apòstrofs i punts.',
    maxlength: 'El nom no pot tenir més de 100 caràcters.',
  },
  lastName: {
    required: 'Introdueix els teus cognoms.',
    personName: 'Els cognoms només poden contenir lletres, espais, guions, apòstrofs i punts.',
    maxlength: 'Els cognoms no poden tenir més de 100 caràcters.',
  },
  email: {
    required: 'Introdueix el teu correu electrònic.',
    email: 'Introdueix un correu electrònic vàlid (p. e. nom@exemple.com).',
    maxlength: 'El correu electrònic no pot tenir més de 254 caràcters.',
  },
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
    required: 'Indica si estaries disposat/da a instal·lar les proteccions.',
  },
  message: { maxlength: 'El missatge no pot tenir més de 2.000 caràcters.' },
  privacyAccepted: {
    required: "Has d'acceptar la política de privacitat per enviar la sol·licitud.",
  },
};
