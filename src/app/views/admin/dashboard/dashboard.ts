import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { CONTACT_SUBJECT_LABELS } from '../../../shared/contact/contact-request.models';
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
import { ADMIN_SECTION_ROLES } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { hasRole } from '../../../core/auth/auth.utils';
import { toDisplayDateTime, toRelativeAge } from '../../../shared/dates/date-format';
import { URGENT_LABEL } from '../../../shared/cats/cat.constants';
import { THUMBNAIL_WIDTHS } from '../../../shared/cats/cat-photo';
import { imageUrl } from '../../../shared/cats/image-url';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { ADMIN_AVATAR_IMAGE_SIZES } from '../../../shared/components/responsive-image/image-sizes.constants';
import { CATS_LIST_TEXT, STATUS_LABELS } from '../cats/admin-cat.constants';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { focusHeading } from '../../../core/focus-heading';
import { AdminDashboardService } from './admin-dashboard.service';
import {
  CAT_STATS,
  DASHBOARD_TEXT,
  greeting,
  PENDING_LIST_SIZE,
  PENDING_REQUESTS_QUERY,
  URGENT_CATS_QUERY,
} from './dashboard.constants';
import { AdminDashboard, PendingItem, PendingLink, PendingSummary } from './dashboard.models';
import { ADMIN_LABELS } from '../../../layouts/admin/admin-menu.constants';
import { APPLICANT_LABEL, CAT_LABEL } from '../adoption-requests/admin-adoption-request.constants';
import { SENDER_LABEL, SUBJECT_LABEL } from '../contact-requests/admin-contact-request.constants';
import {
  ADMIN_ADOPTION_REQUESTS_PATH,
  ADMIN_CONTACT_REQUESTS_PATH,
  ADMIN_CATS_PATH,
} from '../../../shared/navigation/routes';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

@Component({
  imports: [BemModifierPipe, NgTemplateOutlet, ResponsiveImage, RouterLink],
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
  protected readonly catsPath = ADMIN_CATS_PATH;
  protected readonly pendingQuery = PENDING_REQUESTS_QUERY;
  protected readonly urgentQuery = URGENT_CATS_QUERY;
  protected readonly imageUrl = imageUrl;
  protected readonly thumbnailWidths = THUMBNAIL_WIDTHS;
  protected readonly avatarSizes = ADMIN_AVATAR_IMAGE_SIZES;
  protected readonly urgentLabel = URGENT_LABEL;
  protected readonly relativeAge = toRelativeAge;
  protected readonly exactDate = toDisplayDateTime;

  protected readonly dashboard = signal<AdminDashboard | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly canOpenCats = computed(() => hasRole(this.user(), ADMIN_SECTION_ROLES.cats));
  protected readonly title = computed(() => greeting(this.user()?.name ?? ''));
  protected readonly pending = computed<PendingSummary | null>(() => {
    const dashboard = this.dashboard();
    const adoption = dashboard?.adoptionRequests;
    const contact = dashboard?.contactRequests;
    if (!adoption && !contact) {
      return null;
    }
    const items: PendingItem[] = [
      ...(adoption?.recentPending ?? []).map((request) => ({
        ...request,
        path: ADMIN_ADOPTION_REQUESTS_PATH,
        icon: 'fa-file-lines',
        meta: [
          { label: CAT_LABEL, value: request.catName },
          { label: APPLICANT_LABEL, value: request.applicantName },
        ],
      })),
      ...(contact?.recentPending ?? []).map((request) => ({
        ...request,
        path: ADMIN_CONTACT_REQUESTS_PATH,
        icon: 'fa-envelope',
        meta: [
          { label: SUBJECT_LABEL, value: CONTACT_SUBJECT_LABELS[request.subject] },
          { label: SENDER_LABEL, value: request.senderName },
        ],
      })),
    ];
    const links: PendingLink[] = [
      ...(adoption
        ? [
            {
              label: ADMIN_LABELS.adoptionRequests,
              path: ADMIN_ADOPTION_REQUESTS_PATH,
              count: adoption.pendingCount,
            },
          ]
        : []),
      ...(contact
        ? [
            {
              label: ADMIN_LABELS.contactRequests,
              path: ADMIN_CONTACT_REQUESTS_PATH,
              count: contact.pendingCount,
            },
          ]
        : []),
    ];
    return {
      count: links.reduce((total, link) => total + link.count, 0),
      items: items
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, PENDING_LIST_SIZE),
      links,
    };
  });
  protected readonly hasSections = computed(() => {
    const dashboard = this.dashboard();
    return Boolean(
      dashboard?.catCounts || dashboard?.adoptionRequests || dashboard?.contactRequests,
    );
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
