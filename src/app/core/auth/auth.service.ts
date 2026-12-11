import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, shareReplay, tap } from 'rxjs';
import { EXPIRED_PARAM, RETURN_URL_PARAM } from './auth.constants';
import { AuthUser, LoginCredentials } from './auth.models';
import { ADMIN_LOGIN_PATH } from '../../shared/navigation/routes';
import { AUTH_ENDPOINTS, safeReturnUrl } from './auth.utils';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly currentUser = signal<AuthUser | null>(null);
  private restoreRequest?: Observable<void>;
  private redirecting = false;

  readonly user = this.currentUser.asReadonly();

  restore(): Observable<AuthUser | null> {
    this.restoreRequest ??= this.http.get<AuthUser>(AUTH_ENDPOINTS.me).pipe(
      catchError(() => of(null)),
      map((user) => this.currentUser.set(user)),
      shareReplay(1),
    );
    return this.restoreRequest.pipe(map(() => this.currentUser()));
  }

  login(credentials: LoginCredentials): Observable<AuthUser> {
    return this.http
      .post<AuthUser>(AUTH_ENDPOINTS.login, credentials)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  logout(): Observable<void> {
    return this.http.post<void>(AUTH_ENDPOINTS.logout, null).pipe(
      catchError(() => of(undefined)),
      tap(() => this.currentUser.set(null)),
    );
  }

  setName(name: string): void {
    this.currentUser.update((user) => (user ? { ...user, name } : user));
  }

  expireSession(): void {
    this.currentUser.set(null);
    if (this.redirecting) {
      return;
    }
    this.redirecting = true;
    const returnUrl = safeReturnUrl(this.router.url);
    void this.router
      .navigate([ADMIN_LOGIN_PATH], {
        queryParams: { [RETURN_URL_PARAM]: returnUrl, [EXPIRED_PARAM]: true },
      })
      .finally(() => (this.redirecting = false));
  }
}
