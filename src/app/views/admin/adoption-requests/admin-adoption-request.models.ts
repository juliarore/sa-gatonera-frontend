import { ProtectionsWillingness } from '../../../shared/adoption/adoption-request.models';
import { SortDirection } from '../shared/list-sort';
import { AdminPage } from '../shared/admin-list';

export type AdoptionRequestStatus = 'pending' | 'in_progress' | 'accepted' | 'rejected' | 'closed';
export type AdminAdoptionRequestsSort = 'reference' | 'catName' | 'name' | 'createdAt' | 'status';

interface AdoptionRequestCat {
  id: string;
  name: string;
}

export interface AdminAdoptionRequest {
  id: string;
  referenceNumber: string;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string;
  status: AdoptionRequestStatus;
  cat: AdoptionRequestCat;
  createdAt: string;
}

export type AdminAdoptionRequestsPage = AdminPage<AdminAdoptionRequest>;

export interface AdminAdoptionRequestsQuery {
  search?: string;
  status?: AdoptionRequestStatus | '';
  sort?: AdminAdoptionRequestsSort;
  dir?: SortDirection;
  page?: number;
  limit?: number;
}

export interface AdminAdoptionRequestDetail extends AdminAdoptionRequest {
  pairedCat: AdoptionRequestCat | null;
  postalCode: string;
  town: string;
  message: string | null;
  hasOtherAnimals: boolean;
  otherAnimalsDetails: string | null;
  hasChildren: boolean;
  childrenDetails: string | null;
  hasAllergies: boolean;
  familyAgrees: boolean;
  hasCatExperience: boolean;
  hasWindowProtections: boolean;
  willingToInstallProtections: ProtectionsWillingness | null;
  internalNotes: string | null;
  privacyAcceptedAt: string;
}

export interface UpdateAdoptionRequest {
  status: AdoptionRequestStatus;
  internalNotes: string | null;
}
