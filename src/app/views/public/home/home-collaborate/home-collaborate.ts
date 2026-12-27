import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COLLABORATE_OPTIONS } from '../../../../shared/collaborate/collaborate-options.constants';
import { COLLABORATE_PATH, PAGE_LABELS } from '../../../../shared/navigation/routes';
import { FadeIn } from '../../../../shared/motion/fade-in';

@Component({
  imports: [FadeIn, RouterLink],
  selector: 'app-home-collaborate',
  templateUrl: './home-collaborate.html',
  styleUrl: './home-collaborate.scss',
})
export class HomeCollaborate {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly options = COLLABORATE_OPTIONS;
  protected readonly path = COLLABORATE_PATH;
}
