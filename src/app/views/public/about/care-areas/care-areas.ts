import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COLLABORATE_LABELS } from '../../../../shared/collaborate/collaborate-options.constants';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { DESKTOP_QUERY, TABLET_LARGE_QUERY } from '../../../../shared/navigation/breakpoints';
import { ABOUT_IMAGES, ABOUT_LINKS } from '../about.constants';

@Component({
  selector: 'app-care-areas',
  imports: [ResponsiveImage, RouterLink],
  templateUrl: './care-areas.html',
  styleUrl: './care-areas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareAreas {
  protected readonly images = ABOUT_IMAGES;
  protected readonly links = ABOUT_LINKS;
  protected readonly volunteerLabel = COLLABORATE_LABELS.volunteer;
  protected readonly imageSizes = `${DESKTOP_QUERY} min(656px, 50vw - 64px), ${TABLET_LARGE_QUERY} calc(50vw - 40px), calc(100vw - 48px)`;
}
