export type ProtectionsWillingness = 'yes' | 'no' | 'wants_advice';

export interface CreateAdoptionRequest {
  catSlug: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  postalCode: string;
  town: string;
  message?: string;
  hasOtherAnimals: boolean;
  otherAnimalsDetails?: string;
  hasChildren: boolean;
  childrenDetails?: string;
  hasAllergies: boolean;
  familyAgrees: boolean;
  hasCatExperience: boolean;
  hasWindowProtections: boolean;
  willingToInstallProtections?: ProtectionsWillingness;
  privacyAccepted: true;
  website: string;
}

export interface AdoptionRequestReceipt {
  referenceNumber: string;
}
