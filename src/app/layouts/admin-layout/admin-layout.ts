import { Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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

  protected readonly menu = inject(CompactMenu);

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
      map(() => this.router.url.split(/[?#]/)[0] === '/admin'),
    ),
    { initialValue: false },
  );

  protected readonly breadcrumb = computed<BreadcrumbItem[]>(() =>
    this.onDashboard()
      ? [{ label: DASHBOARD_LABEL }]
      : [{ label: DASHBOARD_LABEL, link: '/admin' }, { label: this.pageTitle() }],
  );

  constructor() {
    this.menu.connect(
      () => this.sidebar().nativeElement,
      () => this.menuToggle(),
    );
  }
}
