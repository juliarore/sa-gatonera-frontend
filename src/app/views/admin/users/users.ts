import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ROLE_LABELS, ROLE_PILL_MODIFIERS } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { initials, isOwnAccount } from '../../../core/auth/auth.utils';
import { toDisplayDateTime } from '../../../shared/cats/date';
import { focusHeading } from '../../../shared/navigation/focus-heading';
import { ADMIN_PROFILE_PATH, ADMIN_USERS_PATH } from '../../../shared/navigation/routes';
import { ADMIN_LIST_TEXT, deleteNotice } from '../shared/admin-list';
import { ADMIN_TEXT } from '../shared/admin-text';
import { StatusNotice, StatusNoticeMessage } from '../status-notice/status-notice';
import { AdminUsersService } from './admin-users.service';
import { UserActionDialog } from '../user-action-dialog/user-action-dialog';
import {
  NEVER_LOGGED_IN,
  USER_ACTION_NOTICES,
  USER_ACTIONS_TEXT,
  USER_FIELD_LABELS,
  USERS_LIST_TEXT,
  userStatus,
} from './user.constants';
import { AdminUser, UserAction } from './user.models';

@Component({
  imports: [RouterLink, StatusNotice, UserActionDialog],
  selector: 'app-users',
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {
  private readonly service = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly session = inject(AuthService).user;
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly text = USERS_LIST_TEXT;
  protected readonly labels = USER_FIELD_LABELS;
  protected readonly listText = ADMIN_LIST_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly usersPath = ADMIN_USERS_PATH;
  protected readonly isOwn = (user: AdminUser) => isOwnAccount(user.id, this.session());
  protected readonly detailLink = (user: AdminUser) =>
    this.isOwn(user) ? ADMIN_PROFILE_PATH : `${ADMIN_USERS_PATH}/${user.id}`;
  protected readonly editLink = (user: AdminUser) => `${this.detailLink(user)}/edit`;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly rolePills = ROLE_PILL_MODIFIERS;
  protected readonly never = NEVER_LOGGED_IN;
  protected readonly initials = initials;
  protected readonly status = userStatus;
  protected readonly dateTime = toDisplayDateTime;
  protected readonly editLabel = (name: string) => `${ADMIN_TEXT.edit} ${name}`;
  protected readonly deactivateLabel = (name: string) =>
    `${USER_ACTIONS_TEXT.deactivate} de ${name}`;
  protected readonly deleteLabel = (name: string) => `${USER_ACTIONS_TEXT.delete} de ${name}`;

  protected readonly users = signal<AdminUser[] | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly notice = signal<StatusNoticeMessage | null>(null);
  protected readonly pending = signal<{ user: AdminUser; action: UserAction } | null>(null);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const notice = deleteNotice(this.router.currentNavigation()?.extras.state, USERS_LIST_TEXT);
      if (notice) {
        this.notice.set({ text: notice });
        this.focusHeading();
      }
      this.load();
    }
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.fetch();
  }

  protected retry(): void {
    this.load();
    this.focusHeading();
  }

  protected onActionDone(action: UserAction): void {
    this.refresh(USER_ACTION_NOTICES[action]);
  }

  protected onGone(): void {
    this.refresh(USERS_LIST_TEXT.gone);
  }

  protected closeNotice(): void {
    this.notice.set(null);
    this.focusHeading();
  }

  private refresh(notice: string): void {
    this.pending.set(null);
    this.notice.set({ text: notice });
    this.focusHeading();
    this.fetch();
  }

  private fetch(): void {
    this.service
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  private focusHeading(): void {
    focusHeading(this.injector, this.heading);
  }
}
