import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AdminRequestsApi } from '../shared/requests/admin-requests-api';
import {
  AdminContactRequest,
  AdminContactRequestDetail,
  UpdateContactRequest,
} from './admin-contact-request.models';

@Injectable({ providedIn: 'root' })
export class AdminContactRequestsService extends AdminRequestsApi<
  AdminContactRequest,
  AdminContactRequestDetail,
  UpdateContactRequest
> {
  protected readonly url = `${environment.apiUrl}/admin/contact-requests`;
}
