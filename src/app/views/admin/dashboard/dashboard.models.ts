import { ContactSubject } from '../contact-requests/admin-contact-request.models';
import { CatStatus } from '../cats/admin-cat.models';

interface DashboardCat {
  id: string;
  name: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  coverImageBase: string | null;
}

interface DashboardUrgentCat extends DashboardCat {
  status: CatStatus;
}

interface DashboardFeaturedCat extends DashboardUrgentCat {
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

interface DashboardCats {
  featuredCats: DashboardFeaturedCat[];
  urgentCats: DashboardUrgentCat[];
}

interface DashboardAdoptionRequest {
  id: string;
  referenceNumber: string;
  catName: string;
  applicantName: string;
  createdAt: string;
}

interface DashboardAdoptionRequests {
  pendingCount: number;
  recentPending: DashboardAdoptionRequest[];
}

interface DashboardContactRequest {
  id: string;
  referenceNumber: string;
  senderName: string;
  subject: ContactSubject;
  createdAt: string;
}

interface DashboardContactRequests {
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
