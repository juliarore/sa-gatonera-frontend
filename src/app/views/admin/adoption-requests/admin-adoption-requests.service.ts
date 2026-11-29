import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toDisplayDateTime } from '../../../shared/cats/date';
import {
  AdminAdoptionRequestDetail,
  AdminAdoptionRequestsPage,
  AdminAdoptionRequestsQuery,
  UpdateAdoptionRequest,
} from './admin-adoption-request.models';

function toDisplayDetail(request: AdminAdoptionRequestDetail): AdminAdoptionRequestDetail {
  return {
    ...request,
    createdAt: toDisplayDateTime(request.createdAt),
    privacyAcceptedAt: toDisplayDateTime(request.privacyAcceptedAt),
  };
}

@Injectable({ providedIn: 'root' })
export class AdminAdoptionRequestsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/adoption-requests`;

  list(query: AdminAdoptionRequestsQuery): Observable<AdminAdoptionRequestsPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<AdminAdoptionRequestsPage>(this.url, { params }).pipe(
      map((page) => ({
        ...page,
        items: page.items.map((request) => ({
          ...request,
          createdAt: toDisplayDateTime(request.createdAt),
        })),
      })),
    );
  }

  getById(id: string): Observable<AdminAdoptionRequestDetail> {
    return this.http
      .get<AdminAdoptionRequestDetail>(`${this.url}/${encodeURIComponent(id)}`)
      .pipe(map(toDisplayDetail));
  }

  update(id: string, body: UpdateAdoptionRequest): Observable<AdminAdoptionRequestDetail> {
    return this.http
      .patch<AdminAdoptionRequestDetail>(`${this.url}/${encodeURIComponent(id)}`, body)
      .pipe(map(toDisplayDetail));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
