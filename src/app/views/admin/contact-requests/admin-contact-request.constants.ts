import { CONTACT_SUBJECT_LABELS } from '../../../shared/contact/contact-request.models';
import { ADMIN_LABELS } from '../../../layouts/admin/admin-menu.constants';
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
import { AdminContactRequestsSort, ContactRequestStatus } from './admin-contact-request.models';
import { labelOptions } from '../../../shared/forms/label-options';

export const DEFAULT_SORT: AdminContactRequestsSort = 'createdAt';
export const DEFAULT_SORT_DIRECTION: SortDirection = 'desc';

export const SUBJECT_LABEL = 'Motiu';
export const SENDER_LABEL = 'Remitent';

export const CONTACT_REQUEST_STATUS_LABELS: Record<ContactRequestStatus, string> = {
  pending: PENDING_STATUS_LABEL,
  in_progress: IN_PROGRESS_STATUS_LABEL,
  closed: 'Tancada',
};

export const CONTACT_REQUEST_STATUS_DESCRIPTIONS: Record<ContactRequestStatus, string> = {
  pending: "Encara no s'ha atès la sol·licitud.",
  in_progress: "S'està atenent la sol·licitud.",
  closed: "La sol·licitud ja s'ha resolt.",
};

export const CONTACT_REQUEST_STATUS_OPTIONS = labelOptions(CONTACT_REQUEST_STATUS_LABELS);
export const CONTACT_SUBJECT_OPTIONS = labelOptions(CONTACT_SUBJECT_LABELS);

export const CONTACT_REQUEST_COLUMNS: readonly ListColumn<AdminContactRequestsSort>[] = [
  REFERENCE_COLUMN,
  { sort: 'name', header: SENDER_LABEL, label: 'remitent', directions: ALPHABETICAL },
  CONTACT_COLUMN,
  { sort: 'subject', header: SUBJECT_LABEL, label: 'motiu', directions: ALPHABETICAL },
  CREATED_AT_COLUMN,
  {
    sort: 'status',
    header: STATUS_LABEL,
    label: 'estat',
    directions: { asc: 'pendents primer', desc: 'tancades primer' },
  },
];

export const CONTACT_REQUEST_SORT_COLUMNS = sortableColumns(CONTACT_REQUEST_COLUMNS);

export const CONTACT_REQUESTS_TEXT = {
  ...REQUEST_LIST_TEXT,
  title: ADMIN_LABELS.contactRequests,
  subtitle: 'Consulta i gestiona les sol·licituds rebudes a través del formulari de contacte.',
  subjectLabel: SUBJECT_LABEL,
  allSubjects: 'Tots els motius',
  caption: 'Llistat de sol·licituds de contacte',
} as const;

export const CONTACT_REQUEST_DETAIL_TEXT = {
  ...REQUEST_DETAIL_TEXT,
  sender: { ...REQUEST_DETAIL_TEXT.person, title: 'Dades del remitent' },
  summary: { ...REQUEST_DETAIL_TEXT.summary, subject: SUBJECT_LABEL },
} as const;
