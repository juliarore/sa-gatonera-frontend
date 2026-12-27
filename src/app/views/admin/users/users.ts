import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ROLE_LABELS, ROLE_PILL_MODIFIERS } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { initials, isOwnAccount } from '../../../core/auth/auth.utils';
import { toDisplayDateTime } from '../../../shared/dates/date-format';
import { headingFocus } from '../../../core/focus-heading';
import { ADMIN_PROFILE_PATH, ADMIN_USERS_PATH } from '../../../shared/navigation/routes';
import { ADMIN_LIST_TEXT, deleteNotice } from '../shared/admin-list.utils';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { ariaSort, nextSort, SortDirection } from '../shared/list-sort';
import { AriaSort, SortHeader } from '../shared/sort-header';
import { StatusNotice, StatusNoticeMessage } from '../shared/status-notice/status-notice';
import { AdminUsersService } from './admin-users.service';
import { UserActionDialog } from './user-action-dialog/user-action-dialog';
import {
  NEVER_LOGGED_IN,
  USER_ACTION_NOTICES,
  USER_FIELD_LABELS,
  USER_ACTION_LABELS,
  USERS_LIST_TEXT,
  userStatus,
} from './admin-user.constants';
import { AdminUser, UserAction } from './admin-user.models';

type UsersSortColumn = 'name' | 'email' | 'role' | 'status';

interface UsersSort {
  sort: UsersSortColumn | 'default';
  dir: SortDirection;
}

const SORT_COLUMNS: readonly UsersSortColumn[] = ['name', 'email', 'role', 'status'];
const DEFAULT_SORT: UsersSort = { sort: 'default', dir: 'asc' };
const SORT_TEXT: Record<UsersSortColumn, (user: AdminUser) => string> = {
  name: (user) => user.name,
  email: (user) => user.email,
  role: (user) => ROLE_LABELS[user.role],
  status: (user) => userStatus(user.isActive).label,
};

@Component({
  imports: [RouterLink, SortHeader, StatusNotice, UserActionDialog],
  selector: 'app-users',
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {
  private readonly service = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly session = inject(AuthService).user;
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly focusHeading = headingFocus(this.heading);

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
  protected readonly actionLabels = USER_ACTION_LABELS;

  protected readonly sortColumns = SORT_COLUMNS;

  protected readonly users = signal<AdminUser[] | null>(null);
  private readonly sorting = signal(DEFAULT_SORT);
  protected readonly sortedUsers = computed(() => {
    const users = this.users() ?? [];
    const { sort, dir } = this.sorting();
    if (sort === 'default') {
      return users;
    }
    const text = SORT_TEXT[sort];
    const factor = dir === 'asc' ? 1 : -1;
    return [...users].sort(
      (a, b) => factor * text(a).localeCompare(text(b), 'ca', { sensitivity: 'base' }),
    );
  });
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

  protected sortBy(sort: UsersSortColumn): void {
    this.sorting.set(nextSort(this.sorting(), sort, DEFAULT_SORT));
  }

  protected ariaSort(sort: UsersSortColumn): AriaSort {
    return ariaSort(this.sorting(), sort);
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
}
