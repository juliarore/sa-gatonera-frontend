import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Profile } from '../../../core/auth/auth.models';
import { AuthService } from '../../../core/auth/auth.service';
import { AUTH_ENDPOINTS } from '../../../core/auth/auth.utils';

export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly nameUrl = `${AUTH_ENDPOINTS.me}/name`;
  private readonly passwordUrl = `${AUTH_ENDPOINTS.me}/password`;

  get(): Observable<Profile> {
    return this.http.get<Profile>(AUTH_ENDPOINTS.me);
  }

  updateName(name: string): Observable<Profile> {
    return this.http
      .patch<Profile>(this.nameUrl, { name })
      .pipe(tap((profile) => this.auth.setName(profile.name)));
  }

  changePassword(change: PasswordChange): Observable<void> {
    return this.http.put<void>(this.passwordUrl, change);
  }
}
