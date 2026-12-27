import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AdminUser, NewUser, UserChanges } from './admin-user.models';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/users`;

  list(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(this.url);
  }

  getById(id: string): Observable<AdminUser> {
    return this.http.get<AdminUser>(this.userUrl(id));
  }

  create(user: NewUser): Observable<AdminUser> {
    return this.http.post<AdminUser>(this.url, user);
  }

  update(id: string, changes: UserChanges): Observable<AdminUser> {
    return this.http.patch<AdminUser>(this.userUrl(id), changes);
  }

  setStatus(id: string, isActive: boolean): Observable<AdminUser> {
    return this.http.patch<AdminUser>(`${this.userUrl(id)}/status`, { isActive });
  }

  resetPassword(id: string, password: string): Observable<void> {
    return this.http.put<void>(`${this.userUrl(id)}/password`, { password });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.userUrl(id));
  }

  private userUrl(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }
}
