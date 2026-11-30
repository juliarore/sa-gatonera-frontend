import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import {
  ContactRequestReceipt,
  CreateContactRequest,
} from '../../../../shared/contact/contact-request.models';

@Injectable({ providedIn: 'root' })
export class ContactRequestsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/contact-requests`;

  create(body: CreateContactRequest): Observable<ContactRequestReceipt> {
    return this.http.post<ContactRequestReceipt>(this.url, body);
  }
}
