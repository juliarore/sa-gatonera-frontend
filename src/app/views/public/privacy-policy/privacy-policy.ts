import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LegalPage } from '../../../shared/components/legal-page/legal-page';
import { NEW_TAB_NOTICE } from '../../../shared/text/ui-text.constants';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { PAGE_LABELS } from '../../../shared/navigation/routes';

@Component({
  selector: 'app-privacy-policy',
  imports: [LegalPage],
  templateUrl: './privacy-policy.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPolicy {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly newTabNotice = NEW_TAB_NOTICE;

  constructor() {
    setPageSeo(PAGE_SEO.privacyPolicy);
  }
}
