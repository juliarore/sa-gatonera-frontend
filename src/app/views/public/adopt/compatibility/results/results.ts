import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FIND_COMPANION_PATH } from '../../../../../shared/navigation/routes';
import { CompatibilityResultsService } from '../compatibility-results.service';

@Component({
  selector: 'app-compatibility-results',
  imports: [RouterLink],
  template: `
    <h1>Resultats</h1>
    @if (result(); as result) {
      @if (result.items; as items) {
        <p>{{ items.length === 1 ? '1 gat' : items.length + ' gats' }}</p>
      } @else {
        <p>Sense preferències</p>
      }
    } @else {
      <p><a [routerLink]="questionnairePath">Respon el qüestionari</a></p>
    }
  `,
  styles: `
    :host {
      display: block;
      padding: var(--space-10) var(--public-inline);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Results {
  protected readonly result = inject(CompatibilityResultsService).result;
  protected readonly questionnairePath = FIND_COMPANION_PATH;
}
