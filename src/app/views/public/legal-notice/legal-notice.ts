import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LegalPage } from '../../../shared/components/legal-page/legal-page';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { SITE_HOST, SITE_URL } from '../../../shared/site/site-links.constants';
import { PAGE_LABELS } from '../../../shared/navigation/routes';

@Component({
  selector: 'app-legal-notice',
  imports: [LegalPage],
  templateUrl: './legal-notice.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNotice {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly websiteHost = SITE_HOST;
  protected readonly websiteUrl = SITE_URL;

  constructor() {
    setPageSeo(PAGE_SEO.legalNotice);
  }
}
