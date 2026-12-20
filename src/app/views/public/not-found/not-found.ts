import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  RESPONSE_INIT,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SleepingCat } from '../../../shared/components/sleeping-cat/sleeping-cat';
import { HOME_PATH } from '../../../shared/navigation/routes';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, SleepingCat],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly homePath = HOME_PATH;

  constructor() {
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (responseInit) {
      responseInit.status = 404;
    }

    const meta = inject(Meta);
    meta.updateTag({ name: 'robots', content: 'noindex' });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='robots'"));
  }
}
