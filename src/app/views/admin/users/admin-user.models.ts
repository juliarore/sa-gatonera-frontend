import { UserRole } from '../../../core/auth/auth.models';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface NewUser {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

export type UserAction = 'deactivate' | 'reactivate' | 'delete';

export type UserChanges = Partial<Pick<AdminUser, 'name' | 'email' | 'role'>>;
