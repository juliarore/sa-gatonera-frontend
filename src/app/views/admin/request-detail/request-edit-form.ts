import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CAT_FORM_TEXT } from '../cats/admin-cat.constants';
import { DELETE_DIALOG_TEXT } from '../shared/delete-dialog/delete-dialog';
import { LabelOption, REQUEST_DETAIL_TEXT } from '../shared/request.constants';

type RequestForm = FormGroup<{
  status: FormControl<string>;
  internalNotes: FormControl<string>;
}>;

@Component({
  selector: 'app-request-edit-form',
  imports: [ReactiveFormsModule],
  templateUrl: './request-edit-form.html',
  styleUrl: './request-edit-form.scss',
})
export class RequestEditForm {
  readonly form = input.required<RequestForm>();
  readonly idPrefix = input.required<string>();
  readonly statusOptions = input.required<readonly LabelOption<string>[]>();
  readonly statusDescriptions = input.required<Record<string, string>>();
  readonly saving = input(false);
  readonly saveError = input<string | null>(null);
  readonly notesTooLong = input(false);

  readonly submitted = output<void>();
  readonly cancelled = output<void>();

  private readonly statusSelect = viewChild<ElementRef<HTMLElement>>('statusSelect');

  protected readonly text = REQUEST_DETAIL_TEXT.summary;
  protected readonly savingLabel = CAT_FORM_TEXT.saving;
  protected readonly cancelLabel = DELETE_DIALOG_TEXT.cancel;

  focusStatus(): void {
    this.statusSelect()?.nativeElement.focus();
  }
}
