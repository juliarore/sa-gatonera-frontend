import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AdminDashboard } from './dashboard.models';

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/dashboard`;

  get(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(this.url);
  }
}
