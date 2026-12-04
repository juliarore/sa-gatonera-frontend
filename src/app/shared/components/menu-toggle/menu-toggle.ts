import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CloseIcon } from '../close-icon/close-icon';

@Component({
  imports: [CloseIcon],
  selector: 'app-menu-toggle',
  templateUrl: './menu-toggle.html',
  styleUrl: './menu-toggle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuToggle {
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  readonly open = input.required<boolean>();
  readonly controls = input.required<string>();
  readonly toggled = output<void>();

  protected readonly label = 'Menú de navegació';

  focus(): void {
    this.button().nativeElement.focus();
  }
}
