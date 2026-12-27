import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_SUBJECT_LABELS } from '../../../shared/contact/contact-request.models';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { REQUEST_LIST, RequestList } from '../shared/requests/request-list';
import { SortHeader } from '../shared/sort-header';
import { StatusNotice } from '../shared/status-notice/status-notice';
import { AdminContactRequestsService } from './admin-contact-requests.service';
import {
  CONTACT_REQUEST_COLUMNS,
  CONTACT_REQUEST_SORT_COLUMNS,
  CONTACT_REQUEST_STATUS_LABELS,
  CONTACT_REQUEST_STATUS_OPTIONS,
  CONTACT_REQUESTS_TEXT,
  CONTACT_SUBJECT_OPTIONS,
  DEFAULT_SORT,
  DEFAULT_SORT_DIRECTION,
} from './admin-contact-request.constants';
import {
  AdminContactRequest,
  AdminContactRequestsSort,
  ContactRequestsFilter,
} from './admin-contact-request.models';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

@Component({
  selector: 'app-contact-requests',
  imports: [BemModifierPipe, RouterLink, DeleteDialog, Pagination, SortHeader, StatusNotice],
  templateUrl: './contact-requests.html',
  styleUrl: './contact-requests.scss',
  providers: [
    {
      provide: REQUEST_LIST,
      useFactory: () => {
        const service = inject(AdminContactRequestsService);
        return {
          filters: {
            status: CONTACT_REQUEST_STATUS_OPTIONS.map((option) => option.value),
            subject: CONTACT_SUBJECT_OPTIONS.map((option) => option.value),
          },
          sortColumns: CONTACT_REQUEST_SORT_COLUMNS,
          defaultSort: DEFAULT_SORT,
          defaultDir: DEFAULT_SORT_DIRECTION,
          sortedBy: CONTACT_REQUESTS_TEXT.sortedBy,
          list: (query: object) => service.list(query),
          remove: (id: string) => service.delete(id),
        };
      },
    },
  ],
})
export class ContactRequests extends RequestList<
  AdminContactRequest,
  AdminContactRequestsSort,
  ContactRequestsFilter
> {
  protected readonly text = CONTACT_REQUESTS_TEXT;
  protected readonly columns = CONTACT_REQUEST_COLUMNS;
  protected readonly statusOptions = CONTACT_REQUEST_STATUS_OPTIONS;
  protected readonly statusLabels = CONTACT_REQUEST_STATUS_LABELS;
  protected readonly subjectOptions = CONTACT_SUBJECT_OPTIONS;
  protected readonly subjectLabels = CONTACT_SUBJECT_LABELS;
}
