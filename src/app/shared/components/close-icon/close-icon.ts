import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-close-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  `,
  // Sense flex, l'element hi afegiria l'alçada de línia i descentraria la icona.
  host: { style: 'display: flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CloseIcon {}
