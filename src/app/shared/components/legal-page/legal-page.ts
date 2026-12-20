import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-legal-page',
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalPage {
  readonly heading = input.required<string>();
}
