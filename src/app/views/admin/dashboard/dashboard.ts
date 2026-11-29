import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { toDisplayDateTime, toRelativeAge } from '../../../shared/cats/date';
import { URGENT_LABEL } from '../../../shared/cats/cat.constants';
import { imageUrl } from '../../../shared/cats/image-url';
import { CATS_LIST_TEXT, STATUS_LABELS } from '../cats/cat.constants';
import { ADMIN_TEXT } from '../shared/admin-text';
import { focusHeading } from '../shared/focus-heading';
import { AdminDashboardService } from './admin-dashboard.service';
import {
  ADOPTION_REQUESTS_LIST_PATH,
  CAT_STATS,
  CATS_LIST_PATH,
  DASHBOARD_TEXT,
  greeting,
  PENDING_ADOPTION_REQUESTS_QUERY,
  URGENT_CATS_QUERY,
} from './dashboard.constants';
import { AdminDashboard } from './dashboard.models';

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly service = inject(AdminDashboardService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly user = inject(AuthService).user;

  protected readonly text = DASHBOARD_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly addCatLabel = CATS_LIST_TEXT.addCat;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly catStats = CAT_STATS;
  protected readonly catsPath = CATS_LIST_PATH;
  protected readonly requestsPath = ADOPTION_REQUESTS_LIST_PATH;
  protected readonly pendingQuery = PENDING_ADOPTION_REQUESTS_QUERY;
  protected readonly urgentQuery = URGENT_CATS_QUERY;
  protected readonly imageUrl = imageUrl;
  protected readonly urgentLabel = URGENT_LABEL;
  protected readonly relativeAge = toRelativeAge;
  protected readonly exactDate = toDisplayDateTime;

  protected readonly dashboard = signal<AdminDashboard | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly title = computed(() => greeting(this.user()?.name ?? ''));
  protected readonly hasSections = computed(() => {
    const dashboard = this.dashboard();
    return Boolean(dashboard?.cats || dashboard?.adoptionRequests || dashboard?.contactRequests);
  });

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.load();
    }
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service
      .get()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (dashboard) => {
          this.dashboard.set(dashboard);
          this.loading.set(false);
        },
        error: () => {
          this.dashboard.set(null);
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  protected retry(): void {
    this.load();
    focusHeading(this.injector, this.heading);
  }
}
