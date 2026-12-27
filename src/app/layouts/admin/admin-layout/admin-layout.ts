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
import { CompactMenu } from '../../../shared/navigation/compact-menu.service';
import { ADMIN_SECTION_ROLES, ROLE_LABELS } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { TOP_NAVIGATION } from '../../../core/page-focus.service';
import { setAdminRobots } from '../../../shared/seo/admin-robots';
import { hasRole, initials } from '../../../core/auth/auth.utils';
import { ADMIN_LOGIN_PATH, ADMIN_PATH } from '../../../shared/navigation/routes';
import {
  ADMIN_ACCOUNT_MENU,
  ADMIN_ACCOUNT_TEXT,
  ADMIN_LAYOUT_TEXT,
  ADMIN_LOGO_ALT,
  ADMIN_MENU,
  AdminMenuItem,
} from '../admin-menu.constants';
import { AdminPageLabel } from '../admin-page-label.service';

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
  private readonly menuPanel = viewChild.required<ElementRef<HTMLElement>>('menuPanel');
  private readonly menuToggle = viewChild.required(MenuToggle);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly menu = inject(CompactMenu);
  protected readonly keepRobots = setAdminRobots();
  protected readonly user = this.auth.user;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly initials = initials;
  protected readonly accountText = ADMIN_ACCOUNT_TEXT;
  protected readonly layoutText = ADMIN_LAYOUT_TEXT;
  protected readonly logoAlt = ADMIN_LOGO_ALT;
  protected readonly adminPath = ADMIN_PATH;
  protected readonly topNavigation = TOP_NAVIGATION;
  protected readonly menuItems = computed(() => this.allowed(ADMIN_MENU));
  protected readonly accountItems = computed(() => this.allowed(ADMIN_ACCOUNT_MENU));

  private readonly trail = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const items: (BreadcrumbItem & { namedByPage?: boolean })[] = [];
        const segments: string[] = [];
        let current: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
        while (current) {
          segments.push(...current.url.map((segment) => segment.path));
          const label = current.routeConfig?.data?.['breadcrumb'] as string | undefined;
          if (label) {
            const namedByPage = !!current.routeConfig?.data?.['namedByPage'];
            items.push({ label, link: `/${segments.join('/')}`, namedByPage });
          }
          current = current.firstChild;
        }
        return items;
      }),
    ),
    { requireSync: true },
  );

  protected readonly breadcrumb = computed<BreadcrumbItem[]>(() => {
    const items = this.trail();
    const pageLabel = this.pageLabel();
    const marked = items.findIndex((item) => item.namedByPage);
    const named = marked === -1 ? items.length - 1 : marked;
    return items.map((item, index) =>
      index === named ? { ...item, label: pageLabel ?? item.label } : item,
    );
  });

  constructor() {
    this.menu.connect(
      () => this.menuPanel().nativeElement,
      () => this.menuToggle(),
    );
  }

  private allowed(items: readonly AdminMenuItem[]): AdminMenuItem[] {
    return items.filter(
      (item) => !item.section || hasRole(this.user(), ADMIN_SECTION_ROLES[item.section]),
    );
  }

  protected logout(): void {
    this.auth
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.router.navigate([ADMIN_LOGIN_PATH]));
  }
}
