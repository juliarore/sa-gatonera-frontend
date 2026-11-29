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
  counts: DashboardCatCounts;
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
  oldestPending: DashboardAdoptionRequest[];
}

export interface DashboardContactRequest {
  id: string;
  senderName: string;
  subject: string;
  createdAt: string;
}

export interface DashboardContactRequests {
  pendingCount: number;
  oldestPending: DashboardContactRequest[];
}

export interface AdminDashboard {
  cats?: DashboardCats;
  adoptionRequests?: DashboardAdoptionRequests;
  contactRequests?: DashboardContactRequests;
}
