import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type AriaSort = 'ascending' | 'descending' | 'none';

@Component({
  selector: 'th[appSortHeader]',
  host: { scope: 'col', '[attr.aria-sort]': 'ariaSort()' },
  styleUrl: './sort-header.scss',
  template: `
    <button type="button" class="table__sort" (click)="sorted.emit()">
      {{ label() }}
      <i
        class="fa-solid"
        [class]="{
          'fa-sort': ariaSort() === 'none',
          'fa-sort-up': ariaSort() === 'ascending',
          'fa-sort-down': ariaSort() === 'descending',
        }"
        aria-hidden="true"
      ></i>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortHeader {
  readonly label = input.required<string>();
  readonly ariaSort = input.required<AriaSort>();
  readonly sorted = output<void>();
}
