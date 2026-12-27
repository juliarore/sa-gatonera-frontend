import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  Injector,
  linkedSignal,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  EMPTY,
  filter,
  map,
  Observable,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { StatusNoticeMessage } from '../status-notice/status-notice';
import {
  AdminPage,
  ADMIN_LIST_TEXT,
  debouncedSearch,
  deleteNotice,
  isNavigablePage,
  PAGE_SIZE,
  pageAfterDelete,
  pageParam,
  shownRange,
} from '../admin-list.utils';
import { ADMIN_TEXT } from '../admin-text.constants';
import { focusHeading } from '../../../../core/focus-heading';
import { listFocus } from '../list-focus';
import { ariaSort, nextSort, SortColumn, SortDirection, sortDescription } from '../list-sort';
import { DELETE_REQUEST_TEXT } from './request.constants';
import { AriaSort } from '../sort-header';

interface RequestListItem {
  id: string;
  referenceNumber: string;
}

interface RequestListState<S extends string, F extends string> {
  search: string;
  filters: Record<F, string>;
  sort: S;
  dir: SortDirection;
  page: number;
}

type RequestListChanges<S extends string, F extends string> = Partial<
  Omit<RequestListState<S, F>, 'filters'> & { filters: Partial<Record<F, string>> }
>;

interface RequestListConfig<T, S extends string, F extends string> {
  filters: Record<F, readonly string[] | null>;
  sortColumns: readonly SortColumn<S>[];
  defaultSort: S;
  defaultDir: SortDirection;
  sortedBy: string;
  list: (query: object) => Observable<AdminPage<T>>;
  remove: (id: string) => Observable<void>;
}

export const REQUEST_LIST = new InjectionToken<RequestListConfig<never, string, string>>(
  'REQUEST_LIST',
);

@Directive()
export abstract class RequestList<T extends RequestListItem, S extends string, F extends string> {
  private readonly config = inject(REQUEST_LIST) as unknown as RequestListConfig<T, S, F>;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly retry$ = new BehaviorSubject<void>(undefined);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly searchInput$ = new Subject<string>();
  private readonly focus = listFocus();

  protected readonly listText = ADMIN_LIST_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly deleteText = DELETE_REQUEST_TEXT;
  protected readonly notice = signal<StatusNoticeMessage | null>(null);
  protected readonly deleteTarget = signal<T | null>(null);
  protected readonly deleteRequest = () => this.config.remove(this.deleteTarget()?.id ?? '');

  private readonly state$ = this.route.queryParamMap.pipe(map((params) => this.parse(params)));
  protected readonly state = toSignal(this.state$, { requireSync: true });
  protected readonly searchDraft = linkedSignal({
    source: this.state,
    computation: (state) => state.search,
  });
  protected readonly hasFilters = computed(() =>
    Boolean(this.state().search || Object.values<string>(this.state().filters).some(Boolean)),
  );
  protected readonly sortSummary = computed(
    () => `${this.config.sortedBy} ${sortDescription(this.config.sortColumns, this.state())}`,
  );

  protected readonly results = signal<AdminPage<T> | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly shown = computed(() => shownRange(this.results()));

  constructor() {
    this.searchInput$
      .pipe(debouncedSearch(this.searchDraft), takeUntilDestroyed())
      .subscribe((search) => this.updateUrl({ search }));

    if (isPlatformBrowser(this.platformId)) {
      const notice = deleteNotice(
        this.router.currentNavigation()?.extras.state,
        DELETE_REQUEST_TEXT,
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
        switchMap(([{ filters, ...state }]) =>
          this.config.list({ ...state, ...filters, limit: PAGE_SIZE }).pipe(
            tap((results) => {
              this.results.set(results);
              this.loading.set(false);
              this.focus.restore();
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

  protected onFilterChange(key: F, event: Event): void {
    this.updateUrl({
      filters: { [key]: (event.target as HTMLSelectElement).value } as Partial<Record<F, string>>,
    });
  }

  protected clearFilters(): void {
    this.updateUrl({ search: '', filters: this.emptyFilters() });
    this.focus.moveToSearch();
  }

  protected sortBy(sort: S): void {
    this.focus.keepSortButton();
    this.updateUrl(
      nextSort(this.state(), sort, {
        sort: this.config.defaultSort,
        dir: this.config.defaultDir,
      }),
    );
  }

  protected ariaSort(sort: S): AriaSort {
    return ariaSort(this.state(), sort);
  }

  protected goToPage(page: number): void {
    if (isNavigablePage(page, this.results())) {
      this.focus.moveToTableTitle();
      this.updateUrl({ page });
    }
  }

  protected retry(): void {
    this.retry$.next();
  }

  protected afterDelete(message: string): void {
    this.deleteTarget.set(null);
    this.showNotice(message);
    const previousPage = pageAfterDelete(this.results());
    if (previousPage) {
      this.updateUrl({ page: previousPage });
    } else {
      this.retry();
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

  private emptyFilters(): Record<F, string> {
    return Object.fromEntries(Object.keys(this.config.filters).map((key) => [key, ''])) as Record<
      F,
      string
    >;
  }

  private parse(params: ParamMap): RequestListState<S, F> {
    const filters = Object.fromEntries(
      (Object.entries(this.config.filters) as [F, readonly string[] | null][]).map(
        ([key, values]) => {
          const value = params.get(key) ?? '';
          return [key, !values || values.includes(value) ? value : ''];
        },
      ),
    ) as Record<F, string>;
    const sort = params.get('sort') ?? '';
    return {
      search: (params.get('search') ?? '').trim(),
      filters,
      sort: this.config.sortColumns.some((column) => column.sort === sort)
        ? (sort as S)
        : this.config.defaultSort,
      dir: params.get('dir') === 'asc' ? 'asc' : this.config.defaultDir,
      page: pageParam(params.get('page')),
    };
  }

  private updateUrl(changes: RequestListChanges<S, F>): void {
    const current = this.state();
    const state: RequestListState<S, F> = {
      ...current,
      page: 1,
      ...changes,
      filters: { ...current.filters, ...changes.filters },
    };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: state.search || null,
        ...Object.fromEntries(
          Object.entries<string>(state.filters).map(([key, value]) => [key, value || null]),
        ),
        sort: state.sort === this.config.defaultSort ? null : state.sort,
        dir: state.dir === this.config.defaultDir ? null : state.dir,
        page: state.page > 1 ? state.page : null,
      },
    });
  }
}
