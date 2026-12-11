import { Component, computed, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Breadcrumb, BreadcrumbItem } from '../../../shared/components/breadcrumb/breadcrumb';
import { MenuToggle } from '../../../shared/components/menu-toggle/menu-toggle';
import { CompactMenu } from '../../../shared/navigation/compact-menu';
import { ADMIN_SECTION_ROLES, ROLE_LABELS } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { TOP_NAVIGATION } from '../../../core/page-focus.service';
import { hasRole, initials } from '../../../core/auth/auth.utils';
import {
  ADMIN_LOGIN_PATH,
  ADMIN_PATH,
  ADMIN_PROFILE_PATH,
} from '../../../shared/navigation/routes';
import {
  ADMIN_ACCOUNT_TEXT,
  ADMIN_LAYOUT_TEXT,
  ADMIN_LOGO_ALT,
  ADMIN_MENU,
} from '../../../shared/navigation/admin-menu';
import { AdminPageLabel } from '../../../shared/navigation/admin-page-label';

@Component({
  imports: [Breadcrumb, MenuToggle, RouterOutlet, RouterLink, RouterLinkActive],
  providers: [CompactMenu],
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  private readonly router = inject(Router);
  private readonly pageLabel = inject(AdminPageLabel).current;
  private readonly sidebar = viewChild.required<ElementRef<HTMLElement>>('sidebar');
  private readonly menuToggle = viewChild.required(MenuToggle);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly menu = inject(CompactMenu);
  protected readonly user = this.auth.user;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly initials = initials;
  protected readonly accountText = ADMIN_ACCOUNT_TEXT;
  protected readonly layoutText = ADMIN_LAYOUT_TEXT;
  protected readonly logoAlt = ADMIN_LOGO_ALT;
  protected readonly adminPath = ADMIN_PATH;
  protected readonly profilePath = ADMIN_PROFILE_PATH;
  protected readonly topNavigation = TOP_NAVIGATION;
  protected readonly menuItems = computed(() =>
    ADMIN_MENU.filter(
      (item) => !item.section || hasRole(this.user(), ADMIN_SECTION_ROLES[item.section]),
    ),
  );

  private readonly trail = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const items: BreadcrumbItem[] = [];
        const segments: string[] = [];
        let current: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
        while (current) {
          segments.push(...current.url.map((segment) => segment.path));
          const label = current.routeConfig?.data?.['breadcrumb'] as string | undefined;
          if (label) {
            items.push({ label, link: `/${segments.join('/')}` });
          }
          current = current.firstChild;
        }
        return items;
      }),
    ),
    { initialValue: [] },
  );

  protected readonly breadcrumb = computed<BreadcrumbItem[]>(() => {
    const items = this.trail();
    const last = items.at(-1);
    return last ? [...items.slice(0, -1), { label: this.pageLabel() ?? last.label }] : items;
  });

  constructor() {
    this.menu.connect(
      () => this.sidebar().nativeElement,
      () => this.menuToggle(),
    );
  }

  protected logout(): void {
    this.auth
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.router.navigate([ADMIN_LOGIN_PATH]));
  }
}
