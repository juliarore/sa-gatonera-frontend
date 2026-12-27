import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-announcer',
  host: { class: 'visually-hidden', role: 'status' },
  template: '{{ message() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Announcer {
  readonly message = input.required<string>();
}
