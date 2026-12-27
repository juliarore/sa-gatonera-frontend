import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { AuthUser } from '../../../core/auth/auth.models';
import { AdminUser } from './admin-user.models';
import { EXAMPLE_USER, SECOND_EXAMPLE_USER } from '../../../testing/example-users.testing';

const ME: AuthUser = {
  id: 'me',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'admin',
};

export const OTHER: AdminUser = {
  id: '2',
  name: SECOND_EXAMPLE_USER.name,
  email: SECOND_EXAMPLE_USER.email,
  role: 'cat_manager',
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const SELF: AdminUser = { ...OTHER, ...ME, lastLoginAt: '2026-03-04T10:15:00.000Z' };

export const httpError = (status: number, code?: string) =>
  throwError(() => new HttpErrorResponse({ status, error: code ? { code } : null }));

export function usersServiceStub(user: AdminUser = OTHER) {
  return {
    list: vi.fn(() => of([SELF, OTHER])),
    getById: vi.fn(() => of(user)),
    create: vi.fn(() => of({ ...OTHER, id: '9' })),
    update: vi.fn(() => of(user)),
    setStatus: vi.fn((_id: string, isActive: boolean) => of({ ...user, isActive })),
    resetPassword: vi.fn(() => of(undefined)),
    delete: vi.fn(() => of(undefined)),
  };
}

export const authStub = () => ({ user: signal(ME).asReadonly() });

export function stubDialog(): void {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
