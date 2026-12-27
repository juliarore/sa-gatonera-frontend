import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { ADMIN_TEXT } from '../admin-text.constants';

export const DELETE_DIALOG_TEXT = {
  confirm: 'Eliminar',
  deleting: 'Eliminant...',
  cancel: ADMIN_TEXT.cancel,
} as const;

@Component({
  selector: 'app-delete-dialog',
  templateUrl: './delete-dialog.html',
  styleUrl: './delete-dialog.scss',
})
export class DeleteDialog {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly question = input.required<string>();
  readonly errorMessage = input.required<string>();
  readonly action = input.required<() => Observable<void>>();
  readonly confirmLabel = input<string>(DELETE_DIALOG_TEXT.confirm);
  readonly busyLabel = input<string>(DELETE_DIALOG_TEXT.deleting);
  readonly danger = input(true);
  readonly errorFor = input<((error: unknown) => string | null) | null>(null);

  readonly deleted = output<void>();
  readonly gone = output<void>();
  readonly cancelled = output<void>();

  protected readonly text = DELETE_DIALOG_TEXT;
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected cancel(): void {
    this.dialog().nativeElement.close();
  }

  protected onNativeCancel(event: Event): void {
    if (this.busy()) {
      event.preventDefault();
    }
  }

  protected confirm(): void {
    this.busy.set(true);
    this.error.set(null);
    this.action()()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.deleted.emit(),
        error: (error: unknown) => {
          this.busy.set(false);
          if (error instanceof HttpErrorResponse && error.status === 404) {
            this.gone.emit();
          } else {
            this.error.set(this.errorFor()?.(error) ?? this.errorMessage());
          }
        },
      });
  }
}
