import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LegalPage } from '../../../shared/components/legal-page/legal-page';
import { setPageDescription } from '../../../shared/seo/page-description';

const WEBSITE_HOST = 'sagatonerablanes.netlify.app';

@Component({
  selector: 'app-legal-notice',
  imports: [LegalPage],
  templateUrl: './legal-notice.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNotice {
  protected readonly websiteHost = WEBSITE_HOST;
  protected readonly websiteUrl = `https://${WEBSITE_HOST}`;

  constructor() {
    setPageDescription(
      "Informació legal del lloc web de l'Associació Sa Gatonera Blanes: titularitat, condicions d'ús, propietat intel·lectual i responsabilitat.",
    );
  }
}
