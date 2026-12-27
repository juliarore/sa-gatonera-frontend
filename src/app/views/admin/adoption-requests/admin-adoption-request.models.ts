import { CatStatus } from '../cats/admin-cat.models';
import { ProtectionsWillingness } from '../../../shared/adoption/adoption-request.models';

export type AdoptionRequestStatus = 'pending' | 'in_progress' | 'accepted' | 'rejected' | 'closed';
export type AdminAdoptionRequestsSort = 'reference' | 'catName' | 'name' | 'createdAt' | 'status';

export interface AdoptionRequestCatOption {
  id: string;
  name: string;
}

interface AdoptionRequestCat extends AdoptionRequestCatOption {
  slug: string;
  status: CatStatus;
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
