import { afterNextRender, ElementRef, inject, Injector, Signal } from '@angular/core';

export function focusAfterRender(
  injector: Injector,
  target: () => HTMLElement | null | undefined,
): void {
  afterNextRender(() => target()?.focus(), { injector });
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
