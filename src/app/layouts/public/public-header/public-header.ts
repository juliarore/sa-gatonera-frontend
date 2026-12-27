import { Component, effect, ElementRef, inject, signal, untracked, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { TOP_NAVIGATION } from '../../../core/page-focus.service';
import { MenuToggle } from '../../../shared/components/menu-toggle/menu-toggle';
import { CompactMenu } from '../../../shared/navigation/compact-menu.service';
import { HEADER_LOGO, LOGO_HOME_ALT } from '../../../shared/site/logo.constants';
import { CATALOG_PATH, HOME_PATH } from '../../../shared/navigation/routes';
import { MENU_ITEMS, MenuGroupItem } from './public-menu.constants';

const HOVER_POINTER_QUERY = '(hover: hover)';

@Component({
  imports: [MenuToggle, RouterLink, RouterLinkActive],
  selector: 'app-public-header',
  templateUrl: './public-header.html',
  styleUrl: './public-header.scss',
  host: {
    '(document:click)': 'closeAllMenusOnOutsideClick($event)',
    '(document:keydown.escape)': 'closeOpenMenuOnEscape()',
  },
})
export class PublicHeader {
  protected readonly logoAlt = LOGO_HOME_ALT;
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly menuToggle = viewChild.required(MenuToggle);

  private hoverOpenedGroupKey: string | null = null;

  protected readonly logo = HEADER_LOGO;
  protected readonly homePath = HOME_PATH;
  protected readonly menuItems = MENU_ITEMS;
  protected readonly topNavigation = TOP_NAVIGATION;
  private readonly dropdownLinkMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'exact',
  };
  private readonly catalogLinkMatch: IsActiveMatchOptions = {
    ...this.dropdownLinkMatch,
    paths: 'subset',
  };
  protected readonly menu = inject(CompactMenu);
  protected readonly openGroupKey = signal<string | null>(null);

  private readonly currentPath = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
      map((url) => url.split(/[?#]/)[0]),
    ),
    { initialValue: '' },
  );

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeDropdown());

    this.menu.connect(
      () => this.panel().nativeElement,
      () => this.menuToggle(),
    );

    effect(() => {
      const compactOpen = this.menu.isCompact() && this.menu.isOpen();
      untracked(() => {
        this.closeDropdown();
        if (compactOpen) {
          this.openGroupKey.set(this.findActiveGroupKey());
        }
      });
    });
  }

  protected getButtonId(groupKey: string): string {
    return `dropdown-button-${groupKey}`;
  }

  protected getDropdownId(groupKey: string): string {
    return `dropdown-${groupKey}`;
  }

  protected isRouteInGroup(group: MenuGroupItem): boolean {
    const path = this.currentPath();
    return group.links.some((link) => path === link.path || path.startsWith(`${link.path}/`));
  }

  protected getLinkMatch(path: string): IsActiveMatchOptions {
    return path === CATALOG_PATH ? this.catalogLinkMatch : this.dropdownLinkMatch;
  }

  private findActiveGroupKey(): string | null {
    const group = this.menuItems.find(
      (item): item is MenuGroupItem => item.kind === 'group' && this.isRouteInGroup(item),
    );
    return group?.key ?? null;
  }

  protected toggleDropdown(groupKey: string): void {
    if (this.openGroupKey() === groupKey && this.hoverOpenedGroupKey === groupKey) {
      this.hoverOpenedGroupKey = null;
      return;
    }
    this.hoverOpenedGroupKey = null;
    this.openGroupKey.update((current) => (current === groupKey ? null : groupKey));
  }

  protected openDropdownOnHover(groupKey: string): void {
    if (!this.canOpenOnHover()) {
      return;
    }
    this.openGroupKey.set(groupKey);
    this.hoverOpenedGroupKey = groupKey;
  }

  protected closeDropdownOnHoverEnd(event: MouseEvent, groupKey: string): void {
    const dropdown = (event.currentTarget as HTMLElement).querySelector('.dropdown');
    if (this.hoverOpenedGroupKey !== groupKey || dropdown?.contains(document.activeElement)) {
      return;
    }
    this.closeDropdown();
  }

  protected closeDropdownOnFocusLeave(event: FocusEvent, groupKey: string): void {
    if (this.menu.isCompact()) {
      return;
    }
    const group = event.currentTarget as HTMLElement;
    const nextFocused = event.relatedTarget as Node | null;
    if (nextFocused && !group.contains(nextFocused) && this.openGroupKey() === groupKey) {
      this.closeDropdown();
    }
  }

  protected closeAllMenusOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeAllMenus();
    }
  }

  protected closeOpenMenuOnEscape(): void {
    if (this.menu.isOpen()) {
      this.menu.closeAndFocusToggle();
      return;
    }
    const groupKey = this.openGroupKey();
    if (groupKey) {
      const hadFocus = this.host.nativeElement.contains(document.activeElement);
      this.closeDropdown();
      if (hadFocus) {
        this.focusElement(`#${this.getButtonId(groupKey)}`);
      }
    }
  }

  private closeDropdown(): void {
    this.openGroupKey.set(null);
    this.hoverOpenedGroupKey = null;
  }

  protected closeAllMenus(): void {
    this.closeDropdown();
    this.menu.close();
  }

  private canOpenOnHover(): boolean {
    return !this.menu.isCompact() && window.matchMedia(HOVER_POINTER_QUERY).matches;
  }

  private focusElement(selector: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus();
  }
}
