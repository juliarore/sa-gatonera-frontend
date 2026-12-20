import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LegalPage } from '../../../shared/components/legal-page/legal-page';
import { setPageDescription } from '../../../shared/seo/page-description';

@Component({
  selector: 'app-privacy-policy',
  imports: [LegalPage],
  templateUrl: './privacy-policy.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPolicy {
  constructor() {
    setPageDescription(
      "Consulta com l'Associació Sa Gatonera Blanes tracta les teves dades personals, durant quant de temps les conserva i quins drets pots exercir.",
    );
  }
}
