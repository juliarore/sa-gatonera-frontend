import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { PAGE_LABELS } from '../../../shared/navigation/routes';
import { ABOUT_IMAGES, ABOUT_LINKS } from './about.constants';
import { CareAreas } from './care-areas/care-areas';
import { ColonyStats } from './colony-stats/colony-stats';
import { DocumentaryVideo } from './documentary-video/documentary-video';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { pageBreadcrumb } from '../../../shared/components/breadcrumb/page-breadcrumb';
import { PAGE_HERO_IMAGE_SIZES } from '../../../shared/components/responsive-image/image-sizes.constants';

@Component({
  selector: 'app-about-page',
  imports: [Breadcrumb, CareAreas, ColonyStats, DocumentaryVideo, ResponsiveImage, RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly heroSizes = PAGE_HERO_IMAGE_SIZES;
  protected readonly breadcrumb = pageBreadcrumb(PAGE_LABELS.about);
  protected readonly images = ABOUT_IMAGES;
  protected readonly links = ABOUT_LINKS;

  constructor() {
    setPageSeo(PAGE_SEO.about);
  }
}
