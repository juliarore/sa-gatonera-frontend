import { Component, computed, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Breadcrumb, BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb';
import { MenuToggle } from '../../shared/components/menu-toggle/menu-toggle';
import { CompactMenu } from '../../shared/navigation/compact-menu';
import { ADMIN_SECTION_ROLES, ROLE_LABELS } from '../../core/auth/auth.constants';
import { AuthService } from '../../core/auth/auth.service';
import { hasRole } from '../../core/auth/auth.utils';
import { ADMIN_LOGIN_PATH, ADMIN_PATH } from '../../shared/navigation/routes';
import { ADMIN_ACCOUNT_TEXT, ADMIN_MENU } from './admin-menu';

const DASHBOARD_LABEL = "Panell d'administració";

@Component({
  imports: [Breadcrumb, MenuToggle, RouterOutlet, RouterLink, RouterLinkActive],
  providers: [CompactMenu],
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly sidebar = viewChild.required<ElementRef<HTMLElement>>('sidebar');
  private readonly menuToggle = viewChild.required(MenuToggle);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly menu = inject(CompactMenu);
  protected readonly user = this.auth.user;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly accountText = ADMIN_ACCOUNT_TEXT;
  protected readonly adminPath = ADMIN_PATH;
  protected readonly menuItems = computed(() =>
    ADMIN_MENU.filter(
      (item) => !item.section || hasRole(this.user(), ADMIN_SECTION_ROLES[item.section]),
    ),
  );

  protected readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let current = this.route;
        while (current.firstChild) {
          current = current.firstChild;
        }
        return (current.snapshot?.data['title'] as string | undefined) ?? '';
      }),
    ),
    { initialValue: '' },
  );

  // Al dashboard la miga només mostra «Panell d'administració», sense enllaç, perquè ja som a la pàgina.
  protected readonly onDashboard = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.router.url.split(/[?#]/)[0] === ADMIN_PATH),
    ),
    { initialValue: false },
  );

  protected readonly breadcrumb = computed<BreadcrumbItem[]>(() =>
    this.onDashboard()
      ? [{ label: DASHBOARD_LABEL }]
      : [{ label: DASHBOARD_LABEL, link: ADMIN_PATH }, { label: this.pageTitle() }],
  );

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
