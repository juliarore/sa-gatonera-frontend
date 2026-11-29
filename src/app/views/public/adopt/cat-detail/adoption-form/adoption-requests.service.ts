import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  AdoptionRequestReceipt,
  CreateAdoptionRequest,
} from '../../../../../shared/adoption/adoption-request.models';

@Injectable({ providedIn: 'root' })
export class AdoptionRequestsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/adoption-requests`;

  create(body: CreateAdoptionRequest): Observable<AdoptionRequestReceipt> {
    return this.http.post<AdoptionRequestReceipt>(this.url, body);
  }
}
