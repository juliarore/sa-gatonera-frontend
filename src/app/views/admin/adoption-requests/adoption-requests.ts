import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { RouterLink } from '@angular/router';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { REQUEST_LIST, RequestList } from '../shared/requests/request-list';
import { SortHeader } from '../shared/sort-header';
import { StatusNotice } from '../shared/status-notice/status-notice';
import { AdminAdoptionRequestsService } from './admin-adoption-requests.service';
import {
  ADOPTION_REQUEST_COLUMNS,
  ADOPTION_REQUEST_SORT_COLUMNS,
  ADOPTION_REQUEST_STATUS_LABELS,
  ADOPTION_REQUEST_STATUS_OPTIONS,
  ADOPTION_REQUESTS_TEXT,
  DEFAULT_SORT,
  DEFAULT_SORT_DIRECTION,
} from './admin-adoption-request.constants';
import { AdminAdoptionRequest, AdminAdoptionRequestsSort } from './admin-adoption-request.models';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

@Component({
  selector: 'app-adoption-requests',
  imports: [BemModifierPipe, RouterLink, DeleteDialog, Pagination, SortHeader, StatusNotice],
  templateUrl: './adoption-requests.html',
  styleUrl: './adoption-requests.scss',
  providers: [
    {
      provide: REQUEST_LIST,
      useFactory: () => {
        const service = inject(AdminAdoptionRequestsService);
        return {
          filters: {
            status: ADOPTION_REQUEST_STATUS_OPTIONS.map((option) => option.value),
            catId: null,
          },
          sortColumns: ADOPTION_REQUEST_SORT_COLUMNS,
          defaultSort: DEFAULT_SORT,
          defaultDir: DEFAULT_SORT_DIRECTION,
          sortedBy: ADOPTION_REQUESTS_TEXT.sortedBy,
          list: (query: object) => service.list(query),
          remove: (id: string) => service.delete(id),
        };
      },
    },
  ],
})
export class AdoptionRequests extends RequestList<
  AdminAdoptionRequest,
  AdminAdoptionRequestsSort,
  'status' | 'catId'
> {
  protected readonly cats = toSignal(
    inject(AdminAdoptionRequestsService)
      .cats()
      .pipe(catchError(() => of([]))),
    { initialValue: [] },
  );
  protected readonly text = ADOPTION_REQUESTS_TEXT;
  protected readonly columns = ADOPTION_REQUEST_COLUMNS;
  protected readonly statusOptions = ADOPTION_REQUEST_STATUS_OPTIONS;
  protected readonly statusLabels = ADOPTION_REQUEST_STATUS_LABELS;
}
