import { ProtectionsWillingness } from '../../../shared/adoption/adoption-request.models';
import { ADMIN_TEXT } from '../shared/admin-text';
import { DELETE_DIALOG_TEXT } from '../delete-dialog/delete-dialog';
import { SortColumn, SortDirection } from '../shared/list-sort';
import { AdminAdoptionRequestsSort, AdoptionRequestStatus } from './admin-adoption-request.models';

export const DEFAULT_SORT: AdminAdoptionRequestsSort = 'createdAt';
export const DEFAULT_SORT_DIRECTION: SortDirection = 'desc';

export const ADOPTION_REQUEST_STATUS_LABELS: Record<AdoptionRequestStatus, string> = {
  pending: 'Pendent',
  in_progress: 'En curs',
  accepted: 'Acceptada',
  rejected: 'Rebutjada',
  closed: 'Cancel·lada',
};

export const ADOPTION_REQUEST_STATUS_DESCRIPTIONS: Record<AdoptionRequestStatus, string> = {
  pending: "Sol·licitud nova, encara no s'ha contactat amb la persona.",
  in_progress: "S'està gestionant: contacte, entrevista o visita en curs.",
  accepted: "L'associació ha aprovat l'adopció amb aquesta persona.",
  rejected: "L'associació ha decidit no continuar amb aquesta sol·licitud.",
  closed:
    "La persona s'ha retirat o la sol·licitud ja no és aplicable (per exemple, el gat s'ha adoptat).",
};

export const ADOPTION_REQUEST_STATUS_OPTIONS = (
  Object.entries(ADOPTION_REQUEST_STATUS_LABELS) as [AdoptionRequestStatus, string][]
).map(([value, label]) => ({ value, label }));

const CREATED_AT_LABEL = 'Data i hora de la sol·licitud';
const CAT_LABEL = 'Gat';
const STATUS_LABEL = 'Estat';
const CHRONOLOGICAL: SortColumn<AdminAdoptionRequestsSort>['directions'] = {
  asc: 'més antigues primer',
  desc: 'més recents primer',
};
const ALPHABETICAL: SortColumn<AdminAdoptionRequestsSort>['directions'] = {
  asc: 'A-Z',
  desc: 'Z-A',
};

export const ADOPTION_REQUEST_COLUMNS: readonly (
  SortColumn<AdminAdoptionRequestsSort> | { header: string; sort?: undefined }
)[] = [
  { sort: 'reference', header: 'Sol·licitud', label: 'referència', directions: CHRONOLOGICAL },
  { sort: 'catName', header: CAT_LABEL, label: 'gat', directions: ALPHABETICAL },
  { sort: 'name', header: 'Sol·licitant', label: 'sol·licitant', directions: ALPHABETICAL },
  { header: 'Contacte' },
  { sort: 'createdAt', header: 'Data i hora', label: 'data', directions: CHRONOLOGICAL },
  {
    sort: 'status',
    header: STATUS_LABEL,
    label: 'estat',
    directions: { asc: 'pendents primer', desc: 'cancel·lades primer' },
  },
];

export const ADOPTION_REQUEST_SORT_COLUMNS = ADOPTION_REQUEST_COLUMNS.filter(
  (column): column is SortColumn<AdminAdoptionRequestsSort> => column.sort !== undefined,
);

export const adoptionRequestTitle = (reference: string) => `Sol·licitud ${reference}`;

export const ADOPTION_REQUESTS_TEXT = {
  title: "Sol·licituds d'adopció",
  subtitle: "Consulta i gestiona les sol·licituds d'adopció.",
  searchLabel: 'Cerca per sol·licitant, gat, correu o referència',
  statusLabel: STATUS_LABEL,
  tableTitle: 'Llistat de sol·licituds',
  caption: "Llistat de sol·licituds d'adopció",
  sortedBy: 'Ordenades per',
  noun: 'sol·licituds',
  loading: 'Carregant sol·licituds...',
  error: "No s'han pogut carregar les sol·licituds. Torna-ho a provar.",
  empty: 'No hi ha sol·licituds.',
  emptyFiltered: "No s'ha trobat cap sol·licitud amb aquests filtres.",
  editFor: (reference: string) => `Editar la sol·licitud ${reference}`,
} as const;

export const WILLINGNESS_LABELS: Record<ProtectionsWillingness, string> = {
  yes: ADMIN_TEXT.yes,
  no: ADMIN_TEXT.no,
  wants_advice: "Vol rebre assessorament sobre opcions d'instal·lació",
};

export const ADOPTION_REQUEST_DETAIL_TEXT = {
  backToList: 'Tornar a les sol·licituds',
  createdAt: CREATED_AT_LABEL,
  applicant: {
    title: 'Dades del sol·licitant',
    firstName: 'Nom',
    lastName: 'Cognoms',
    email: 'Correu electrònic',
    phone: 'Telèfon',
    postalCode: 'Codi postal',
    town: 'Població',
    privacy: 'Política de privacitat',
    privacyAccepted: (date: string) => `Acceptada el ${date}`,
  },
  summary: {
    title: 'Resum',
    status: STATUS_LABEL,
    cat: 'Gat sol·licitat',
    notes: 'Notes internes',
    noNotes: 'Sense notes',
    notesTooLong: 'Les notes internes no poden tenir més de 5.000 caràcters.',
    save: 'Desar els canvis',
  },
  home: {
    title: 'Llar i convivència',
    details: {
      otherAnimalsDetails: 'Espècie, edat i esterilització',
      childrenDetails: 'Edat dels nens',
    },
  },
  safety: { title: "Seguretat a l'habitatge" },
  message: { title: 'Missatge' },
  pageTitle: (reference: string) => `${adoptionRequestTitle(reference)} | Sa Gatonera`,
  loading: 'Carregant la sol·licitud...',
  notFound: "No s'ha trobat aquesta sol·licitud.",
  error: "No s'ha pogut carregar la sol·licitud. Torna-ho a provar.",
} as const;

const DELETE_ADOPTION_REQUEST_ACTION = (reference: string) =>
  `Eliminar la sol·licitud ${reference}`;

export const DELETE_ADOPTION_REQUEST_TEXT = {
  ...DELETE_DIALOG_TEXT,
  actionFor: DELETE_ADOPTION_REQUEST_ACTION,
  question: (reference: string) =>
    `${DELETE_ADOPTION_REQUEST_ACTION(reference)}? Aquesta acció no es pot desfer.`,
  error: "No s'ha pogut eliminar la sol·licitud. Torna-ho a provar.",
  deleted: 'Sol·licitud eliminada',
  gone: 'Aquesta sol·licitud ja no existeix.',
} as const;

export const INTERNAL_NOTES_MAX_LENGTH = 5000;
