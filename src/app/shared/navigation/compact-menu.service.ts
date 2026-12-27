import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  effect,
  inject,
  Injectable,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { BELOW_NAV_QUERY } from './breakpoints';

interface Focusable {
  focus(): void;
}

@Injectable()
export class CompactMenu {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private panel: () => HTMLElement | undefined = () => undefined;
  private toggleButton: () => Focusable | undefined = () => undefined;

  readonly isOpen = signal(false);
  readonly isCompact = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close());

    effect(() => this.lockPageScroll(this.isOpen()));
    this.destroyRef.onDestroy(() => this.lockPageScroll(false));
    afterNextRender(() => this.watchViewport());
  }

  connect(panel: () => HTMLElement | undefined, toggleButton: () => Focusable | undefined): void {
    this.panel = panel;
    this.toggleButton = toggleButton;
  }

  toggle(): void {
    if (this.isOpen()) {
      this.closeAndFocusToggle();
      return;
    }
    this.isOpen.set(true);
    afterNextRender(() => this.panel()?.querySelector<HTMLElement>('a[href], button')?.focus(), {
      injector: this.injector,
    });
  }

  close(): void {
    this.isOpen.set(false);
  }

  closeAndFocusToggle(): void {
    if (!this.isOpen()) {
      return;
    }
    this.close();
    this.toggleButton()?.focus();
  }

  private lockPageScroll(locked: boolean): void {
    this.document.body.style.overflow = locked ? 'hidden' : '';
  }

  private watchViewport(): void {
    const query = window.matchMedia(BELOW_NAV_QUERY);
    const sync = () => {
      this.isCompact.set(query.matches);
      this.close();
    };
    this.isCompact.set(query.matches);
    query.addEventListener('change', sync);
    this.destroyRef.onDestroy(() => query.removeEventListener('change', sync));
  }
}
