import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_SUBJECT_LABELS } from '../../../shared/contact/contact-request.models';
import { ADMIN_CONTACT_REQUESTS_PATH } from '../../../shared/navigation/routes';
import { AdminContactRequestsService } from '../contact-requests/admin-contact-requests.service';
import {
  CONTACT_REQUEST_DETAIL_TEXT,
  CONTACT_REQUEST_STATUS_DESCRIPTIONS,
  CONTACT_REQUEST_STATUS_LABELS,
  CONTACT_REQUEST_STATUS_OPTIONS,
} from '../contact-requests/admin-contact-request.constants';
import {
  AdminContactRequestDetail,
  ContactRequestStatus,
} from '../contact-requests/admin-contact-request.models';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { REQUEST_DETAIL, RequestDetail, RequestUpdate } from '../shared/requests/request-detail';
import { RequestDeleteButton } from '../shared/requests/request-delete-button';
import { RequestEditButton } from '../shared/requests/request-edit-button';
import { RequestEditForm } from '../shared/requests/request-edit-form';
import { StatusNotice } from '../shared/status-notice/status-notice';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

@Component({
  selector: 'app-contact-request-detail',
  imports: [
    BemModifierPipe,
    NgTemplateOutlet,
    RouterLink,
    DeleteDialog,
    RequestDeleteButton,
    RequestEditButton,
    RequestEditForm,
    StatusNotice,
  ],
  templateUrl: './contact-request-detail.html',
  styleUrl: './contact-request-detail.scss',
  providers: [
    {
      provide: REQUEST_DETAIL,
      useFactory: () => {
        const service = inject(AdminContactRequestsService);
        return {
          listPath: ADMIN_CONTACT_REQUESTS_PATH,
          get: (id: string) => service.getById(id),
          update: (id: string, body: RequestUpdate) =>
            service.update(id, { ...body, status: body.status as ContactRequestStatus }),
          remove: (id: string) => service.delete(id),
        };
      },
    },
  ],
})
export class ContactRequestDetail extends RequestDetail<AdminContactRequestDetail> {
  protected readonly text = CONTACT_REQUEST_DETAIL_TEXT;
  protected readonly statusLabels = CONTACT_REQUEST_STATUS_LABELS;
  protected readonly statusOptions = CONTACT_REQUEST_STATUS_OPTIONS;
  protected readonly statusDescriptions = CONTACT_REQUEST_STATUS_DESCRIPTIONS;
  protected readonly subjectLabels = CONTACT_SUBJECT_LABELS;
}
