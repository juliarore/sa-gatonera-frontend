import { ContactSubject } from '../contact-requests/admin-contact-request.models';
import { CatStatus } from '../cats/cat.models';

export interface DashboardCat {
  id: string;
  name: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
}

export interface DashboardUrgentCat extends DashboardCat {
  status: CatStatus;
}

export interface DashboardFeaturedCat extends DashboardUrgentCat {
  slug: string;
  isUrgent: boolean;
}

export interface DashboardCatCounts {
  available: number;
  fostered: number;
  reserved: number;
  adopted: number;
  urgent: number;
}

export interface DashboardCats {
  featuredCats: DashboardFeaturedCat[];
  urgentCats: DashboardUrgentCat[];
}

export interface DashboardAdoptionRequest {
  id: string;
  referenceNumber: string;
  catName: string;
  applicantName: string;
  createdAt: string;
}

export interface DashboardAdoptionRequests {
  pendingCount: number;
  recentPending: DashboardAdoptionRequest[];
}

export interface DashboardContactRequest {
  id: string;
  referenceNumber: string;
  senderName: string;
  subject: ContactSubject;
  createdAt: string;
}

export interface DashboardContactRequests {
  pendingCount: number;
  recentPending: DashboardContactRequest[];
}

export interface AdminDashboard {
  catCounts?: DashboardCatCounts;
  cats?: DashboardCats;
  adoptionRequests?: DashboardAdoptionRequests;
  contactRequests?: DashboardContactRequests;
}

interface PendingMeta {
  label: string;
  value: string;
}

export interface PendingItem {
  path: string;
  icon: string;
  id: string;
  referenceNumber: string;
  createdAt: string;
  meta: PendingMeta[];
}

export interface PendingLink {
  label: string;
  path: string;
  count: number;
}

export interface PendingSummary {
  count: number;
  items: PendingItem[];
  links: PendingLink[];
}
