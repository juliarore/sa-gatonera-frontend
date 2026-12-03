import { DestroyRef, effect, inject, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminPageLabel {
  readonly current = signal<string | null>(null);
}

export function bindAdminPageLabel(label: () => string | null): void {
  const current = inject(AdminPageLabel).current;
  effect(() => current.set(label()));
  inject(DestroyRef).onDestroy(() => current.set(null));
}
