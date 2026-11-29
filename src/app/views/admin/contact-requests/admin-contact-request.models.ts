export type ContactRequestStatus = 'pending' | 'in_progress' | 'closed';
export type ContactSubject =
  'adoption' | 'foster' | 'volunteering' | 'membership' | 'collaboration' | 'other';
export type AdminContactRequestsSort = 'reference' | 'name' | 'subject' | 'createdAt' | 'status';
export type ContactRequestsFilter = 'status' | 'subject';

export interface AdminContactRequest {
  id: string;
  referenceNumber: string;
  senderName: string;
  email: string;
  subject: ContactSubject;
  status: ContactRequestStatus;
  messageExcerpt: string;
  createdAt: string;
}

export interface AdminContactRequestDetail {
  id: string;
  referenceNumber: string;
  firstName: string;
  lastName: string | null;
  email: string;
  subject: ContactSubject;
  message: string;
  status: ContactRequestStatus;
  internalNotes: string | null;
  privacyAcceptedAt: string;
  createdAt: string;
}

export interface UpdateContactRequest {
  status: ContactRequestStatus;
  internalNotes: string | null;
}
