import { DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

export function setPageDescription(content: string): void {
  const meta = inject(Meta);
  meta.updateTag({ name: 'description', content });
  inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
}
