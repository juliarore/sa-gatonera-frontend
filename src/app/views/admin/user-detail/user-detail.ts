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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ROLE_LABELS, ROLE_PILL_MODIFIERS } from '../../../core/auth/auth.constants';
import { toDisplayDateTime } from '../../../shared/dates/date-format';
import { bindAdminPageLabel } from '../../../layouts/admin/admin-page-label.service';
import { focusHeading } from '../../../core/focus-heading';
import { ADMIN_USERS_PATH } from '../../../shared/navigation/routes';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { httpStatus } from '../shared/http.utils';
import { StatusNotice, StatusNoticeMessage } from '../shared/status-notice/status-notice';
import { AdminUsersService } from '../users/admin-users.service';
import { UserActionDialog } from '../users/user-action-dialog/user-action-dialog';
import {
  NEVER_LOGGED_IN,
  USER_ACTION_LABELS,
  USER_ACTION_NOTICES,
  USER_ACTIONS_TEXT,
  USER_DETAIL_TEXT,
  USER_FIELD_LABELS,
  userStatus,
} from '../users/admin-user.constants';
import { AdminUser, UserAction } from '../users/admin-user.models';

@Component({
  imports: [RouterLink, StatusNotice, UserActionDialog],
  selector: 'app-user-detail',
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.scss',
})
export class UserDetail {
  private readonly service = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private pendingNotice = this.noticeFromNavigation();

  protected readonly text = USER_DETAIL_TEXT;
  protected readonly labels = USER_FIELD_LABELS;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly actionsText = USER_ACTIONS_TEXT;
  protected readonly actionLabels = USER_ACTION_LABELS;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly rolePills = ROLE_PILL_MODIFIERS;
  protected readonly never = NEVER_LOGGED_IN;
  protected readonly dateTime = toDisplayDateTime;
  protected readonly editPath = `${ADMIN_USERS_PATH}/${this.id}/edit`;

  protected readonly user = signal<AdminUser | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly notice = signal<StatusNoticeMessage | null>(null);
  protected readonly status = computed(() => userStatus(this.user()?.isActive ?? false));
  protected readonly action = signal<UserAction | null>(null);

  constructor() {
    bindAdminPageLabel(() => this.user()?.name ?? null);
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.load();
    }
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service
      .getById(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user) => {
          this.user.set(user);
          this.loading.set(false);
          if (this.pendingNotice) {
            this.notice.set({ text: this.pendingNotice });
            this.pendingNotice = null;
            this.focusHeading();
          }
        },
        error: (error: unknown) => {
          if (httpStatus(error) === 404) {
            this.leaveGone();
            return;
          }
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  protected onActionDone(action: UserAction): void {
    this.action.set(null);
    if (action === 'delete') {
      void this.router.navigate([ADMIN_USERS_PATH], { state: { deleted: true } });
      return;
    }
    const isActive = action === 'reactivate';
    this.user.update((user) => user && { ...user, isActive });
    this.notice.set({ text: USER_ACTION_NOTICES[action] });
    this.focusHeading();
  }

  protected leaveGone(): void {
    void this.router.navigate([ADMIN_USERS_PATH], { state: { gone: true }, replaceUrl: true });
  }

  protected closeNotice(): void {
    this.notice.set(null);
    this.focusHeading();
  }

  private focusHeading(): void {
    focusHeading(this.injector, this.heading);
  }

  private noticeFromNavigation(): string | null {
    const state = this.router.currentNavigation()?.extras.state;
    const key = (['created', 'saved'] as const).find((name) => state?.[name]);
    return key ? USER_DETAIL_TEXT[key] : null;
  }
}
