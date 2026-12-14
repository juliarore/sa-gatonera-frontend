import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Breadcrumb, BreadcrumbItem } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { HOME_PATH } from '../../../shared/navigation/routes';
import { ABOUT_IMAGES, ABOUT_LINKS } from './about.constants';
import { CareAreas } from './care-areas/care-areas';
import { ColonyStats } from './colony-stats/colony-stats';
import { DocumentaryVideo } from './documentary-video/documentary-video';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: 'Inici', link: HOME_PATH },
  { label: 'Sobre nosaltres' },
];

const DESCRIPTION =
  'Coneix Sa Gatonera, una associació de Blanes dedicada a la protecció dels gats, la gestió de colònies felines i les adopcions responsables.';

@Component({
  selector: 'app-about-page',
  imports: [Breadcrumb, CareAreas, ColonyStats, DocumentaryVideo, ResponsiveImage, RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = ABOUT_IMAGES;
  protected readonly links = ABOUT_LINKS;

  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: DESCRIPTION });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }
}
