import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CountUp } from '../count-up/count-up';
import { ABOUT_STATS } from '../about.constants';

@Component({
  selector: 'app-colony-stats',
  imports: [CountUp],
  templateUrl: './colony-stats.html',
  styleUrl: './colony-stats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColonyStats {
  protected readonly stats = ABOUT_STATS;
  protected readonly currentYear = new Date().getFullYear();
}
