import { DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

export function setAdminRobots(): () => void {
  const meta = inject(Meta);
  const apply = () => void meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  apply();
  inject(DestroyRef).onDestroy(() => meta.removeTag("name='robots'"));
  return apply;
}
