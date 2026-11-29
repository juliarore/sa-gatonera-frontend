import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  EMPTY,
  filter,
  map,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { focusHeading } from '../shared/focus-heading';
import { Pagination } from '../../../shared/components/pagination/pagination';
import {
  ADMIN_LIST_TEXT,
  debouncedSearch,
  deleteNotice,
  isNavigablePage,
  PAGE_SIZE,
  pageAfterDelete,
  pageParam,
  shownRange,
} from '../shared/admin-list';
import { ariaSort, nextSort, SortDirection, sortDescription } from '../shared/list-sort';
import { DeleteDialog } from '../delete-dialog/delete-dialog';
import { StatusNotice, StatusNoticeMessage } from '../status-notice/status-notice';
import { AdminAdoptionRequestsService } from './admin-adoption-requests.service';
import {
  DEFAULT_SORT,
  DEFAULT_SORT_DIRECTION,
  DELETE_ADOPTION_REQUEST_TEXT,
  ADOPTION_REQUEST_COLUMNS,
  ADOPTION_REQUEST_SORT_COLUMNS,
  ADOPTION_REQUEST_STATUS_LABELS,
  ADOPTION_REQUEST_STATUS_OPTIONS,
  ADOPTION_REQUESTS_TEXT,
} from './admin-adoption-request.constants';
import {
  AdminAdoptionRequest,
  AdminAdoptionRequestsPage,
  AdminAdoptionRequestsSort,
  AdoptionRequestStatus,
} from './admin-adoption-request.models';
import { ADMIN_TEXT } from '../shared/admin-text';

interface AdoptionRequestsUrlState {
  search: string;
  status: AdoptionRequestStatus | '';
  sort: AdminAdoptionRequestsSort;
  dir: SortDirection;
  page: number;
}

const STATUS_VALUES: string[] = ADOPTION_REQUEST_STATUS_OPTIONS.map((option) => option.value);
const SORT_VALUES: string[] = ADOPTION_REQUEST_SORT_COLUMNS.map((column) => column.sort);

function parseUrlState(params: ParamMap): AdoptionRequestsUrlState {
  const status = params.get('status') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    search: (params.get('search') ?? '').trim(),
    status: STATUS_VALUES.includes(status) ? (status as AdoptionRequestStatus) : '',
    sort: SORT_VALUES.includes(sort) ? (sort as AdminAdoptionRequestsSort) : DEFAULT_SORT,
    dir: params.get('dir') === 'asc' ? 'asc' : DEFAULT_SORT_DIRECTION,
    page: pageParam(params.get('page')),
  };
}

@Component({
  selector: 'app-adoption-requests',
  imports: [RouterLink, DeleteDialog, Pagination, StatusNotice],
  templateUrl: './adoption-requests.html',
  styleUrl: './adoption-requests.scss',
})
export class AdoptionRequests {
  private readonly adminAdoptionRequests = inject(AdminAdoptionRequestsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly retry$ = new BehaviorSubject<void>(undefined);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly searchInput$ = new Subject<string>();

  protected readonly text = ADOPTION_REQUESTS_TEXT;
  protected readonly listText = ADMIN_LIST_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly columns = ADOPTION_REQUEST_COLUMNS;
  protected readonly statusOptions = ADOPTION_REQUEST_STATUS_OPTIONS;
  protected readonly statusLabels = ADOPTION_REQUEST_STATUS_LABELS;
  protected readonly notice = signal<StatusNoticeMessage | null>(null);
  protected readonly deleteText = DELETE_ADOPTION_REQUEST_TEXT;
  protected readonly deleteTarget = signal<AdminAdoptionRequest | null>(null);
  protected readonly deleteRequest = () =>
    this.adminAdoptionRequests.delete(this.deleteTarget()?.id ?? '');

  private readonly state$ = this.route.queryParamMap.pipe(map(parseUrlState));
  protected readonly state = toSignal(this.state$, { requireSync: true });
  protected readonly searchDraft = linkedSignal({
    source: this.state,
    computation: (state) => state.search,
  });
  protected readonly hasFilters = computed(() =>
    Boolean(this.state().search || this.state().status),
  );
  protected readonly sortSummary = computed(
    () =>
      `${ADOPTION_REQUESTS_TEXT.sortedBy} ${sortDescription(ADOPTION_REQUEST_SORT_COLUMNS, this.state())}`,
  );

  protected readonly requestsPage = signal<AdminAdoptionRequestsPage | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly shown = computed(() => shownRange(this.requestsPage()));

  constructor() {
    this.searchInput$
      .pipe(debouncedSearch(this.searchDraft), takeUntilDestroyed())
      .subscribe((search) => this.updateUrl({ search }));

    if (isPlatformBrowser(this.platformId)) {
      const notice = deleteNotice(
        this.router.currentNavigation()?.extras.state,
        DELETE_ADOPTION_REQUEST_TEXT,
      );
      if (notice) {
        this.showNotice(notice);
      }
    }

    combineLatest([this.state$, this.retry$])
      .pipe(
        filter(() => isPlatformBrowser(this.platformId)),
        tap(() => {
          this.loading.set(true);
          this.error.set(false);
        }),
        switchMap(([state]) =>
          this.adminAdoptionRequests.list({ ...state, limit: PAGE_SIZE }).pipe(
            tap((requestsPage) => {
              this.requestsPage.set(requestsPage);
              this.loading.set(false);
            }),
            catchError(() => {
              this.error.set(true);
              this.loading.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  protected onSearchInput(event: Event): void {
    const search = (event.target as HTMLInputElement).value;
    this.searchDraft.set(search);
    this.searchInput$.next(search);
  }

  protected onStatusChange(event: Event): void {
    this.updateUrl({
      status: (event.target as HTMLSelectElement).value as AdoptionRequestStatus | '',
    });
  }

  protected clearFilters(): void {
    this.updateUrl({ search: '', status: '' });
  }

  protected sortBy(sort: AdminAdoptionRequestsSort): void {
    this.updateUrl(
      nextSort(this.state(), sort, { sort: DEFAULT_SORT, dir: DEFAULT_SORT_DIRECTION }),
    );
  }

  protected ariaSort(sort: AdminAdoptionRequestsSort): 'ascending' | 'descending' | 'none' {
    return ariaSort(this.state(), sort);
  }

  protected goToPage(page: number): void {
    if (isNavigablePage(page, this.requestsPage())) {
      this.updateUrl({ page });
    }
  }

  protected load(): void {
    this.retry$.next();
  }

  protected afterDelete(message: string): void {
    this.deleteTarget.set(null);
    this.showNotice(message);
    const previousPage = pageAfterDelete(this.requestsPage());
    if (previousPage) {
      this.updateUrl({ page: previousPage });
    } else {
      this.load();
    }
  }

  protected closeNotice(): void {
    this.notice.set(null);
    focusHeading(this.injector, this.heading);
  }

  private showNotice(message: string): void {
    this.notice.set({ text: message });
    focusHeading(this.injector, this.heading);
  }

  private updateUrl(changes: Partial<AdoptionRequestsUrlState>): void {
    const state: AdoptionRequestsUrlState = { ...this.state(), page: 1, ...changes };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: state.search || null,
        status: state.status || null,
        sort: state.sort === DEFAULT_SORT ? null : state.sort,
        dir: state.dir === DEFAULT_SORT_DIRECTION ? null : state.dir,
        page: state.page > 1 ? state.page : null,
      },
    });
  }
}
