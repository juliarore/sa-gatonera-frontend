import { afterNextRender, ElementRef, inject, Injector, Signal } from '@angular/core';
import { REDUCED_MOTION_QUERY } from '../shared/navigation/breakpoints';

export function focusAfterRender(
  injector: Injector,
  target: () => HTMLElement | null | undefined,
): void {
  afterNextRender(() => target()?.focus(), { injector });
}

export function focusFieldAfterRender(
  injector: Injector,
  target: () => HTMLElement | null | undefined,
): void {
  afterNextRender(
    () => {
      const field = target();
      if (field) {
        field.focus({ preventScroll: true });
        scrollIntoViewIfHidden(field);
      }
    },
    { injector },
  );
}

function scrollIntoViewIfHidden(field: HTMLElement): void {
  const { top, bottom } = field.getBoundingClientRect();
  const viewportTop = window.visualViewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (window.visualViewport?.height ?? window.innerHeight);
  const headerBottoms = [...document.querySelectorAll('app-public-header, header')]
    .filter((header) => ['sticky', 'fixed'].includes(getComputedStyle(header).position))
    .map((header) => header.getBoundingClientRect().bottom);
  if (top < Math.max(viewportTop, ...headerBottoms) || bottom > viewportBottom) {
    field.scrollIntoView({
      block: 'center',
      behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'instant' : 'smooth',
    });
  }
}

export function focusHeading(
  injector: Injector,
  heading: Signal<ElementRef<HTMLElement> | undefined>,
): void {
  afterNextRender(
    () => {
      const element = heading()?.nativeElement;
      if (!element) {
        return;
      }
      element.setAttribute('tabindex', '-1');
      element.focus();
    },
    { injector },
  );
}

export function headingFocus(heading: Signal<ElementRef<HTMLElement> | undefined>): () => void {
  const injector = inject(Injector);
  return () => focusHeading(injector, heading);
}
