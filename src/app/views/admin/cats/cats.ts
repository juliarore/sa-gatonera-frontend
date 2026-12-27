import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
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
import { AdminCatsService } from './admin-cats.service';
import { StatusNotice, StatusNoticeMessage } from '../shared/status-notice/status-notice';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import {
  DEFAULT_SORT,
  DEFAULT_SORT_DIRECTION,
  CATS_LIST_TEXT,
  DELETE_CAT_TEXT,
  FEATURED_TEXT,
  SORT_COLUMNS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  VISIBILITY_LABELS,
} from './admin-cat.constants';
import {
  AGE_GROUP_OPTIONS,
  AGE_GROUPS,
  GENDER_LABELS,
  URGENT_LABEL,
} from '../../../shared/cats/cat.constants';
import {
  AdminCat,
  AdminCatsPage,
  AdminCatsSort,
  AgeGroup,
  CatStatus,
  FeaturedSummary,
} from './admin-cat.models';
import { listFocus } from '../shared/list-focus';
import { focusHeading } from '../../../core/focus-heading';
import { THUMBNAIL_WIDTHS } from '../../../shared/cats/cat-photo';
import { imageUrl } from '../../../shared/cats/image-url';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { ADMIN_AVATAR_IMAGE_SIZES } from '../../../shared/components/responsive-image/image-sizes.constants';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { ariaSort, nextSort, SortDirection, sortDescription } from '../shared/list-sort';
import { ADMIN_CATS_PATH } from '../../../shared/navigation/routes';
import { AriaSort, SortHeader } from '../shared/sort-header';
import {
  ADMIN_LIST_TEXT,
  debouncedSearch,
  deleteNotice,
  isNavigablePage,
  PAGE_SIZE,
  pageAfterDelete,
  pageParam,
  shownRange,
} from '../shared/admin-list.utils';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

interface CatsUrlState {
  search: string;
  status: CatStatus | '';
  ageGroup: AgeGroup | '';
  urgent: boolean;
  featured: boolean;
  sort: AdminCatsSort;
  dir: SortDirection;
  page: number;
}

const STATUS_VALUES: string[] = STATUS_OPTIONS.map((option) => option.value);
const AGE_GROUP_VALUES: string[] = AGE_GROUP_OPTIONS.map((option) => option.value);
const SORT_VALUES: string[] = SORT_COLUMNS.map((column) => column.sort);

function parseUrlState(params: ParamMap): CatsUrlState {
  const search = (params.get('search') ?? '').trim();
  const status = params.get('status') ?? '';
  const ageGroup = params.get('ageGroup') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    search,
    status: STATUS_VALUES.includes(status) ? (status as CatStatus) : '',
    ageGroup: AGE_GROUP_VALUES.includes(ageGroup) ? (ageGroup as AgeGroup) : '',
    urgent: params.get('urgent') === 'true',
    featured: params.get('featured') === 'true',
    sort: SORT_VALUES.includes(sort) ? (sort as AdminCatsSort) : DEFAULT_SORT,
    dir: params.get('dir') === 'asc' ? 'asc' : DEFAULT_SORT_DIRECTION,
    page: pageParam(params.get('page')),
  };
}

@Component({
  selector: 'app-cats',
  imports: [
    BemModifierPipe,
    SortHeader,
    RouterLink,
    DeleteDialog,
    Pagination,
    ResponsiveImage,
    StatusNotice,
  ],
  templateUrl: './cats.html',
  styleUrl: './cats.scss',
})
export class Cats {
  private readonly adminCats = inject(AdminCatsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly retry$ = new BehaviorSubject<void>(undefined);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly focus = listFocus();

  private readonly searchInput$ = new Subject<string>();

  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly sortColumns = SORT_COLUMNS;
  protected readonly ageGroupOptions = AGE_GROUP_OPTIONS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly ageGroups = AGE_GROUPS;
  protected readonly genderLabels = GENDER_LABELS;
  protected readonly visibilityLabels = VISIBILITY_LABELS;
  protected readonly urgentLabel = URGENT_LABEL;
  protected readonly imageUrl = imageUrl;
  protected readonly thumbnailWidths = THUMBNAIL_WIDTHS;
  protected readonly avatarSizes = ADMIN_AVATAR_IMAGE_SIZES;

  protected readonly featuredLabel = FEATURED_TEXT.label;
  protected readonly featuredCount = signal<number | null>(null);
  protected readonly featuredNotice = computed(() => {
    const count = this.featuredCount();
    if (count === null || count >= 3) {
      return null;
    }
    return count === 0 ? FEATURED_TEXT.summaryNone : FEATURED_TEXT.summaryFew(count);
  });

  protected readonly deleteText = DELETE_CAT_TEXT;
  protected readonly deleteTarget = signal<AdminCat | null>(null);
  protected readonly deleteCat = () => this.adminCats.delete(this.deleteTarget()?.id ?? '');
  protected readonly notice = signal<StatusNoticeMessage | null>(null);

  private readonly state$ = this.route.queryParamMap.pipe(map(parseUrlState));
  protected readonly state = toSignal(this.state$, { requireSync: true });
  protected readonly searchDraft = linkedSignal({
    source: this.state,
    computation: (state) => state.search,
  });
  protected readonly hasFilters = computed(() => {
    const { search, status, ageGroup, urgent, featured } = this.state();
    return Boolean(search || status || ageGroup || urgent || featured);
  });
  protected readonly sortSummary = computed(
    () => `${CATS_LIST_TEXT.sortedBy} ${sortDescription(SORT_COLUMNS, this.state())}`,
  );

  protected readonly catsPage = signal<AdminCatsPage | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  protected readonly text = CATS_LIST_TEXT;
  protected readonly catsPath = ADMIN_CATS_PATH;
  protected readonly listText = ADMIN_LIST_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly shown = computed(() => shownRange(this.catsPage()));

  constructor() {
    this.searchInput$
      .pipe(debouncedSearch(this.searchDraft), takeUntilDestroyed())
      .subscribe((search) => this.updateUrl({ search }));

    if (isPlatformBrowser(this.platformId)) {
      this.loadFeaturedSummary();
      const notice = deleteNotice(this.router.currentNavigation()?.extras.state, DELETE_CAT_TEXT);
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
          this.adminCats
            .list({
              search: state.search,
              status: state.status,
              ageGroup: state.ageGroup,
              isUrgent: state.urgent,
              isFeatured: state.featured,
              sort: state.sort,
              dir: state.dir,
              page: state.page,
              limit: PAGE_SIZE,
            })
            .pipe(
              tap((catsPage) => {
                this.catsPage.set(catsPage);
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

  protected onStatusChange(event: Event): void {
    this.updateUrl({ status: (event.target as HTMLSelectElement).value as CatStatus | '' });
  }

  protected onAgeGroupChange(event: Event): void {
    this.updateUrl({ ageGroup: (event.target as HTMLSelectElement).value as AgeGroup | '' });
  }

  protected onUrgentChange(event: Event): void {
    this.updateUrl({ urgent: (event.target as HTMLInputElement).checked });
  }

  protected onFeaturedChange(event: Event): void {
    this.updateUrl({ featured: (event.target as HTMLInputElement).checked });
  }

  protected clearFilters(): void {
    this.updateUrl({ search: '', status: '', ageGroup: '', urgent: false, featured: false });
    this.focus.moveToSearch();
  }

  protected sortBy(sort: AdminCatsSort): void {
    this.focus.keepSortButton();
    this.updateUrl(
      nextSort(this.state(), sort, { sort: DEFAULT_SORT, dir: DEFAULT_SORT_DIRECTION }),
    );
  }

  protected ariaSort(sort: AdminCatsSort): AriaSort {
    return ariaSort(this.state(), sort);
  }

  protected goToPage(page: number): void {
    if (isNavigablePage(page, this.catsPage())) {
      this.focus.moveToTableTitle();
      this.updateUrl({ page });
    }
  }

  protected load(): void {
    this.retry$.next();
  }

  protected onDeleted(): void {
    this.afterDelete(DELETE_CAT_TEXT.deleted);
  }

  protected onGone(): void {
    this.afterDelete(DELETE_CAT_TEXT.gone);
  }

  protected closeNotice(): void {
    this.notice.set(null);
    this.focusHeading();
  }

  private afterDelete(message: string): void {
    this.deleteTarget.set(null);
    this.showNotice(message);
    this.loadFeaturedSummary();
    const previousPage = pageAfterDelete(this.catsPage());
    if (previousPage) {
      this.updateUrl({ page: previousPage });
    } else {
      this.load();
    }
  }

  private showNotice(message: string): void {
    this.notice.set({ text: message });
    this.focusHeading();
  }

  private loadFeaturedSummary(): void {
    this.adminCats
      .getFeaturedSummary()
      .pipe(
        catchError(() => EMPTY),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((summary: FeaturedSummary) => this.featuredCount.set(summary.count));
  }

  private focusHeading(): void {
    focusHeading(this.injector, this.heading);
  }

  private updateUrl(changes: Partial<CatsUrlState>): void {
    const state: CatsUrlState = { ...this.state(), page: 1, ...changes };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: state.search || null,
        status: state.status || null,
        ageGroup: state.ageGroup || null,
        urgent: state.urgent || null,
        featured: state.featured || null,
        sort: state.sort === DEFAULT_SORT ? null : state.sort,
        dir: state.dir === DEFAULT_SORT_DIRECTION ? null : state.dir,
        page: state.page > 1 ? state.page : null,
      },
    });
  }
}
