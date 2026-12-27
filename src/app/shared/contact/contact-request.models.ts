import { COLLABORATE_LABELS } from '../collaborate/collaborate-options.constants';

export type ContactSubject =
  'adoption' | 'foster' | 'volunteering' | 'membership' | 'collaboration' | 'other';

export const CONTACT_REASON_PARAM = 'reason';

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
  adoption: 'Adopció',
  foster: 'Acollida',
  volunteering: 'Voluntariat',
  membership: COLLABORATE_LABELS.memberRequest,
  collaboration: 'Col·laboració o donació',
  other: 'Altres',
};

export const CONTACT_SUBJECTS = Object.keys(CONTACT_SUBJECT_LABELS) as ContactSubject[];

export function isContactSubject(value: string | null): value is ContactSubject {
  return CONTACT_SUBJECTS.includes(value as ContactSubject);
}

export interface CreateContactRequest {
  firstName: string;
  lastName?: string;
  email: string;
  subject: ContactSubject;
  message: string;
  privacyAccepted: true;
  website: string;
}

export interface ContactRequestReceipt {
  received: true;
}
