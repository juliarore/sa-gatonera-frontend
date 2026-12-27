import { ADMIN_LOGIN_PATH } from '../../shared/navigation/routes';
import { environment } from '../../../environments/environment';
import { AuthUser, UserRole } from './auth.models';

const AUTH_URL = `${environment.apiUrl}/auth`;

export const AUTH_ENDPOINTS = {
  login: `${AUTH_URL}/login`,
  logout: `${AUTH_URL}/logout`,
  me: `${AUTH_URL}/me`,
} as const;

const AUTH_URLS: readonly string[] = Object.values(AUTH_ENDPOINTS);

export function isApiRequest(url: string): boolean {
  return url === environment.apiUrl || url.startsWith(`${environment.apiUrl}/`);
}

export function isAuthRequest(url: string): boolean {
  return AUTH_URLS.includes(url.split('?')[0]);
}

export function safeReturnUrl(url: unknown): string | null {
  if (typeof url !== 'string' || !/^\/admin(?:[/?#]|$)/.test(url)) {
    return null;
  }
  const path = url.split(/[?#]/)[0];
  return path === ADMIN_LOGIN_PATH ? null : url;
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words.slice(0, 1);
  return letters.map((word) => Array.from(word)[0].toUpperCase()).join('');
}

export function hasRole(user: AuthUser | null, roles?: readonly UserRole[]): boolean {
  return !!user && (!roles || roles.includes(user.role));
}

export function isOwnAccount(id: string, user: AuthUser | null): boolean {
  return !!user && id.toLowerCase() === user.id.toLowerCase();
}
