import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { toDisplayDateTime } from '../../../../shared/dates/date-format';
import { toHttpParams } from '../http.utils';
import { AdminPage } from '../admin-list.utils';

interface Dated {
  createdAt: string;
}

interface DatedDetail extends Dated {
  privacyAcceptedAt: string;
}

export abstract class AdminRequestsApi<I extends Dated, D extends DatedDetail, U> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly url: string;

  list(query: object): Observable<AdminPage<I>> {
    return this.http.get<AdminPage<I>>(this.url, { params: toHttpParams(query) }).pipe(
      map((page) => ({
        ...page,
        items: page.items.map((item) => ({
          ...item,
          createdAt: toDisplayDateTime(item.createdAt),
        })),
      })),
    );
  }

  getById(id: string): Observable<D> {
    return this.http
      .get<D>(`${this.url}/${encodeURIComponent(id)}`)
      .pipe(map((detail) => this.toDisplay(detail)));
  }

  update(id: string, body: U): Observable<D> {
    return this.http
      .patch<D>(`${this.url}/${encodeURIComponent(id)}`, body)
      .pipe(map((detail) => this.toDisplay(detail)));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }

  private toDisplay(detail: D): D {
    return {
      ...detail,
      createdAt: toDisplayDateTime(detail.createdAt),
      privacyAcceptedAt: toDisplayDateTime(detail.privacyAcceptedAt),
    };
  }
}
