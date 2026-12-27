import { DELETE_DIALOG_TEXT } from '../delete-dialog/delete-dialog';
import { SortDirection } from '../list-sort';
import { ADMIN_TEXT } from '../admin-text.constants';
import { EMAIL_LABEL } from '../../../../shared/forms/form-messages.constants';

const CHRONOLOGICAL_REQUESTS: Record<SortDirection, string> = {
  asc: 'més antigues primer',
  desc: 'més recents primer',
};

export const ALPHABETICAL: Record<SortDirection, string> = {
  asc: 'A-Z',
  desc: 'Z-A',
};

export type LabelOption<S extends string> = { value: S; label: string };

export const PENDING_STATUS_LABEL = 'Pendent';
export const IN_PROGRESS_STATUS_LABEL = 'En curs';

export function labelOptions<S extends string>(labels: Record<S, string>): LabelOption<S>[] {
  return (Object.entries(labels) as [S, string][]).map(([value, label]) => ({ value, label }));
}

export const STATUS_LABEL = 'Estat';
const CREATED_AT_LABEL = 'Data i hora de la sol·licitud';
export const INTERNAL_NOTES_MAX_LENGTH = 5000;

export const REFERENCE_COLUMN = {
  sort: 'reference',
  header: 'Sol·licitud',
  label: 'referència',
  directions: CHRONOLOGICAL_REQUESTS,
} as const;

export const CONTACT_COLUMN = { header: 'Contacte' } as const;

export const CREATED_AT_COLUMN = {
  sort: 'createdAt',
  header: 'Data i hora',
  label: 'data',
  directions: CHRONOLOGICAL_REQUESTS,
} as const;

export const requestTitle = (reference: string) => `Sol·licitud ${reference}`;
const requestPageTitle = (reference: string) => `${requestTitle(reference)} | Sa Gatonera Blanes`;

export const REQUEST_LIST_TEXT = {
  searchLabel: 'Cerca per referència, nom o correu',
  statusLabel: STATUS_LABEL,
  tableTitle: 'Llistat de sol·licituds',
  sortedBy: 'Ordenades per',
  noun: { one: 'sol·licitud', other: 'sol·licituds' },
  loading: 'Carregant sol·licituds...',
  error: "No s'han pogut carregar les sol·licituds. Torna-ho a provar.",
  empty: 'No hi ha sol·licituds.',
  emptyFiltered: "No s'ha trobat cap sol·licitud amb aquests filtres.",
  editFor: (reference: string) => `Editar la sol·licitud ${reference}`,
} as const;

export const REQUEST_DETAIL_TEXT = {
  backToList: 'Tornar a les sol·licituds',
  createdAt: CREATED_AT_LABEL,
  person: {
    firstName: 'Nom',
    lastName: 'Cognoms',
    email: EMAIL_LABEL,
    privacy: 'Política de privacitat',
    privacyAccepted: (date: string) => `Acceptada el ${date}`,
  },
  summary: {
    title: 'Resum',
    status: STATUS_LABEL,
    notes: 'Notes internes',
    noNotes: 'Sense notes',
    notesTooLong: 'Les notes internes no poden tenir més de 5.000 caràcters.',
    save: ADMIN_TEXT.save,
  },
  message: { title: 'Missatge' },
  pageTitle: requestPageTitle,
  loading: 'Carregant la sol·licitud...',
  notFound: "No s'ha trobat aquesta sol·licitud.",
  error: "No s'ha pogut carregar la sol·licitud. Torna-ho a provar.",
} as const;

const DELETE_REQUEST_ACTION = (reference: string) => `Eliminar la sol·licitud ${reference}`;

export const DELETE_REQUEST_TEXT = {
  ...DELETE_DIALOG_TEXT,
  actionFor: DELETE_REQUEST_ACTION,
  question: (reference: string) =>
    `${DELETE_REQUEST_ACTION(reference)}? Aquesta acció no es pot desfer.`,
  error: "No s'ha pogut eliminar la sol·licitud. Torna-ho a provar.",
  deleted: 'Sol·licitud eliminada',
  gone: 'Aquesta sol·licitud ja no existeix.',
} as const;
