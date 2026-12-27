import { DOCUMENT } from '@angular/common';
import { afterNextRender, ElementRef, inject, Injector } from '@angular/core';

export function listFocus() {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const document = inject(DOCUMENT);
  const injector = inject(Injector);
  const find = (selector: string) => host.querySelector<HTMLElement>(selector);
  let pending: string | null = null;

  return {
    keepSortButton(): void {
      const cell = document.activeElement?.closest('th');
      pending = cell ? `thead th:nth-child(${cell.cellIndex + 1}) button` : null;
    },
    moveToTableTitle(): void {
      pending = '.card--table .card__title';
    },
    moveToSearch(): void {
      find('input[type="search"]')?.focus();
    },
    restore(): void {
      const selector = pending;
      pending = null;
      if (!selector) {
        return;
      }
      afterNextRender(
        () => {
          if (!document.activeElement || document.activeElement === document.body) {
            find(selector)?.focus();
          }
        },
        { injector },
      );
    },
  };
}
