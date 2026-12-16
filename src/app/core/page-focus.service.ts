import { DOCUMENT, ViewportScroller } from '@angular/common';
import { afterNextRender, inject, Injectable, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, Scroll } from '@angular/router';
import { filter, take } from 'rxjs';

export const MAIN_CONTENT_ID = 'main-content';
export const TOP_NAVIGATION = 'top-navigation';

function toPath(url: string): string {
  return url.split(/[?#]/)[0];
}

@Injectable({ providedIn: 'root' })
export class PageFocusService {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly viewportScroller = inject(ViewportScroller);
  private previousPath: string | null = null;

  constructor() {
    // Amb hidratació, la navegació inicial no emet Scroll: la ruta de partida es pren de NavigationEnd.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        take(1),
        takeUntilDestroyed(),
      )
      .subscribe((event) => (this.previousPath ??= toPath(event.urlAfterRedirects)));

    this.router.events
      .pipe(
        filter(
          (event): event is Scroll =>
            event instanceof Scroll && event.routerEvent instanceof NavigationEnd,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.onScroll(event));

    this.viewportScroller.setOffset(() => [0, this.anchorScrollMargin()]);
  }

  skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById(MAIN_CONTENT_ID)?.focus();
  }

  private onScroll({ routerEvent, position, anchor }: Scroll): void {
    const path = toPath((routerEvent as NavigationEnd).urlAfterRedirects);
    const toTop = this.router.lastSuccessfulNavigation()?.extras.info === TOP_NAVIGATION;
    const pageChanged = this.previousPath !== null && path !== this.previousPath;
    this.previousPath = path;

    afterNextRender(
      () => {
        if (position) {
          this.viewportScroller.scrollToPosition(position);
        } else if ((pageChanged || toTop) && !anchor) {
          this.viewportScroller.scrollToPosition([0, 0]);
        }
        if ((pageChanged && !this.hasAnchorFocus(anchor)) || (toTop && !anchor)) {
          this.focusPageHeading();
        }
      },
      { injector: this.injector },
    );
  }

  private hasAnchorFocus(anchor: string | null): boolean {
    const target = anchor ? this.document.getElementById(anchor) : null;
    return !!target?.contains(this.document.activeElement);
  }

  private anchorScrollMargin(): number {
    const view = this.document.defaultView;
    const anchor = decodeURIComponent(view?.location.hash.slice(1) ?? '');
    const target = anchor ? this.document.getElementById(anchor) : null;
    return target && view ? parseFloat(view.getComputedStyle(target).scrollMarginTop) || 0 : 0;
  }

  private focusPageHeading(): void {
    const main = this.document.getElementById(MAIN_CONTENT_ID);
    const target = main?.querySelector<HTMLElement>('h1') ?? main;
    if (!target) {
      return;
    }
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}
