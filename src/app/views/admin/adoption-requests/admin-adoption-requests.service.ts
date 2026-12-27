import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AdminRequestsApi } from '../shared/requests/admin-requests-api';
import {
  AdminAdoptionRequest,
  AdminAdoptionRequestDetail,
  AdoptionRequestCatOption,
  UpdateAdoptionRequest,
} from './admin-adoption-request.models';

@Injectable({ providedIn: 'root' })
export class AdminAdoptionRequestsService extends AdminRequestsApi<
  AdminAdoptionRequest,
  AdminAdoptionRequestDetail,
  UpdateAdoptionRequest
> {
  protected readonly url = `${environment.apiUrl}/admin/adoption-requests`;

  cats(): Observable<AdoptionRequestCatOption[]> {
    return this.http.get<AdoptionRequestCatOption[]>(`${this.url}/cats`);
  }
}
