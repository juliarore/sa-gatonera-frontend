import { ProtectionsWillingness } from '../../../shared/adoption/adoption-request.models';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { ListColumn, sortableColumns, SortDirection } from '../shared/list-sort';
import {
  ALPHABETICAL,
  CONTACT_COLUMN,
  CREATED_AT_COLUMN,
  IN_PROGRESS_STATUS_LABEL,
  PENDING_STATUS_LABEL,
  REFERENCE_COLUMN,
  REQUEST_DETAIL_TEXT,
  REQUEST_LIST_TEXT,
  STATUS_LABEL,
} from '../shared/requests/request.constants';
import { AdminAdoptionRequestsSort, AdoptionRequestStatus } from './admin-adoption-request.models';
import { labelOptions } from '../../../shared/forms/label-options';

export const CAT_LABEL = 'Gat';
export const APPLICANT_LABEL = 'Sol·licitant';

export const DEFAULT_SORT: AdminAdoptionRequestsSort = 'createdAt';
export const DEFAULT_SORT_DIRECTION: SortDirection = 'desc';

export const ADOPTION_REQUEST_STATUS_LABELS: Record<AdoptionRequestStatus, string> = {
  pending: PENDING_STATUS_LABEL,
  in_progress: IN_PROGRESS_STATUS_LABEL,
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

export const ADOPTION_REQUEST_STATUS_OPTIONS = labelOptions(ADOPTION_REQUEST_STATUS_LABELS);

export const ADOPTION_REQUEST_COLUMNS: readonly ListColumn<AdminAdoptionRequestsSort>[] = [
  REFERENCE_COLUMN,
  { sort: 'catName', header: CAT_LABEL, label: 'gat', directions: ALPHABETICAL },
  { sort: 'name', header: APPLICANT_LABEL, label: 'sol·licitant', directions: ALPHABETICAL },
  CONTACT_COLUMN,
  CREATED_AT_COLUMN,
  {
    sort: 'status',
    header: STATUS_LABEL,
    label: 'estat',
    directions: { asc: 'pendents primer', desc: 'cancel·lades primer' },
  },
];

export const ADOPTION_REQUEST_SORT_COLUMNS = sortableColumns(ADOPTION_REQUEST_COLUMNS);

export const ADOPTION_REQUESTS_TEXT = {
  ...REQUEST_LIST_TEXT,
  title: "Sol·licituds d'adopció",
  subtitle: "Consulta i gestiona les sol·licituds d'adopció.",
  allCats: 'Tots els gats',
  catLabel: CAT_LABEL,
  caption: "Llistat de sol·licituds d'adopció",
} as const;

export const WILLINGNESS_LABELS: Record<ProtectionsWillingness, string> = {
  yes: ADMIN_TEXT.yes,
  no: ADMIN_TEXT.no,
  wants_advice: "Vol rebre assessorament sobre opcions d'instal·lació",
};

export const ADOPTION_REQUEST_DETAIL_TEXT = {
  ...REQUEST_DETAIL_TEXT,
  applicant: {
    ...REQUEST_DETAIL_TEXT.person,
    title: 'Dades del sol·licitant',
    phone: 'Telèfon',
    postalCode: 'Codi postal',
    town: 'Població',
  },
  summary: { ...REQUEST_DETAIL_TEXT.summary, cat: 'Gat sol·licitat' },
  home: {
    title: 'Llar i convivència',
    details: {
      otherAnimalsDetails: 'Espècie, edat i esterilització',
      childrenDetails: 'Edat dels nens',
    },
  },
  safety: { title: "Seguretat a l'habitatge" },
} as const;
