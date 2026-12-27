import { Component, ElementRef, output, viewChild } from '@angular/core';
import { ADMIN_TEXT } from '../shared/admin-text.constants';

@Component({
  selector: 'app-request-edit-button',
  styles: ':host { display: contents; }',
  template: `
    <button #button type="button" class="btn btn--secondary" (click)="edited.emit()">
      <i class="fa-solid fa-pencil" aria-hidden="true"></i>
      {{ label }}
    </button>
  `,
})
export class RequestEditButton {
  readonly edited = output<void>();

  private readonly button = viewChild<ElementRef<HTMLElement>>('button');

  protected readonly label = ADMIN_TEXT.edit;

  focus(): void {
    this.button()?.nativeElement.focus();
  }
}
