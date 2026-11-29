import { Component, input, output } from '@angular/core';
import { DELETE_REQUEST_TEXT } from '../shared/request.constants';

@Component({
  selector: 'app-request-delete-button',
  template: `
    <button
      type="button"
      class="btn btn--secondary btn--danger"
      [attr.aria-label]="label()"
      (click)="removed.emit()"
    >
      <i class="fa-solid fa-trash" aria-hidden="true"></i>
      {{ text }}
    </button>
  `,
  styleUrl: './request-delete-button.scss',
})
export class RequestDeleteButton {
  readonly label = input.required<string>();
  readonly removed = output<void>();

  protected readonly text = DELETE_REQUEST_TEXT.confirm;
}
