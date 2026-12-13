import { UserRole } from './auth.models';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  cat_manager: 'Gestor de gats',
  request_manager: 'Gestor de sol·licituds',
  content_manager: 'Gestor de continguts',
};

export const ROLE_PILL_MODIFIERS: Record<UserRole, string> = {
  admin: 'available',
  cat_manager: 'reserved',
  request_manager: 'pending',
  content_manager: 'closed',
};

export const ADMIN_SECTION_ROLES = {
  cats: ['admin', 'cat_manager'],
  adoptionRequests: ['admin', 'request_manager'],
  contactRequests: ['admin', 'request_manager'],
  news: ['admin', 'content_manager'],
  users: ['admin'],
} as const satisfies Record<string, readonly UserRole[]>;

export type AdminSection = keyof typeof ADMIN_SECTION_ROLES;

export const RETURN_URL_PARAM = 'returnUrl';
export const EXPIRED_PARAM = 'expired';
