import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-sleeping-cat',
  templateUrl: './sleeping-cat.html',
  styleUrl: './sleeping-cat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SleepingCat {}
