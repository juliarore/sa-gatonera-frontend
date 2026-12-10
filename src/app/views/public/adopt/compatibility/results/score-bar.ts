import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';

@Component({
  selector: 'app-score-bar',
  templateUrl: './score-bar.html',
  styleUrl: './score-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.featured]': 'featured()' },
})
export class ScoreBar {
  readonly score = input.required<number>();
  readonly featured = input(false);

  protected readonly run = linkedSignal<boolean, number>({
    source: this.featured,
    computation: (featured, previous) =>
      (previous?.value ?? 0) + (featured && previous?.source === false ? 1 : 0),
  });
}
