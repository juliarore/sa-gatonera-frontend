import { ChangeDetectionStrategy, Component, inject, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SleepingCat } from '../../../shared/components/sleeping-cat/sleeping-cat';
import { HOME_PATH } from '../../../shared/navigation/routes';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, SleepingCat],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'public public__main' },
})
export class NotFoundPage {
  protected readonly homePath = HOME_PATH;

  constructor() {
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (responseInit) {
      responseInit.status = 404;
    }
    setPageSeo(PAGE_SEO.notFound);
  }
}
