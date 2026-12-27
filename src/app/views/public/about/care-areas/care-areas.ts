import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COLLABORATE_LABELS } from '../../../../shared/collaborate/collaborate-options.constants';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { TABLET_LARGE_QUERY } from '../../../../shared/navigation/breakpoints';
import { ABOUT_IMAGES, ABOUT_LINKS } from '../about.constants';
import { SPLIT_DESKTOP_SIZE } from '../../../../shared/components/responsive-image/image-sizes.constants';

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
  protected readonly imageSizes = `${SPLIT_DESKTOP_SIZE}, ${TABLET_LARGE_QUERY} calc(50vw - 40px), calc(100vw - 48px)`;
}
