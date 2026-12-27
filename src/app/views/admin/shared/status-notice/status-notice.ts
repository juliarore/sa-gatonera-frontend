import { afterNextRender, Component, effect, input, output, signal } from '@angular/core';
import { ADMIN_TEXT } from '../admin-text.constants';

const NOTICE_VISIBLE_MS = 8000;

export interface StatusNoticeMessage {
  text: string;
}

@Component({
  selector: 'app-status-notice',
  templateUrl: './status-notice.html',
  styleUrl: './status-notice.scss',
})
export class StatusNotice {
  readonly notice = input<StatusNoticeMessage | null>(null);
  readonly closed = output<void>();
  readonly expired = output<void>();

  protected readonly closeLabel = ADMIN_TEXT.closeMessage;
  protected readonly rendered = signal(false);

  constructor() {
    afterNextRender(() => this.rendered.set(true));
    effect((onCleanup) => {
      if (!this.notice()) {
        return;
      }
      const timer = setTimeout(() => this.expired.emit(), NOTICE_VISIBLE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
