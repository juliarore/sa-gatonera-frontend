export type UserRole = 'admin' | 'cat_manager' | 'request_manager' | 'content_manager';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Profile extends AuthUser {
  lastLoginAt: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
