import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb';
import { FeaturedCats } from '../../../../shared/components/featured-cats/featured-cats';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { FadeIn } from '../../../../shared/motion/fade-in';
import { HOME_PATH, PAGE_LABELS } from '../../../../shared/navigation/routes';
import { CONTACT_EMAIL } from '../../../../shared/site/site-links.constants';
import { PROCESS_IMAGES, PROCESS_LINKS } from './process.constants';
import { PAGE_SEO } from '../../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../../shared/seo/page-seo';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: PAGE_LABELS.home, link: HOME_PATH },
  { label: PAGE_LABELS.adoptionProcess },
];

@Component({
  selector: 'app-adoption-process-page',
  imports: [Breadcrumb, FeaturedCats, ResponsiveImage, FadeIn, RouterLink],
  templateUrl: './process.html',
  styleUrl: './process.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionProcessPage {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = PROCESS_IMAGES;
  protected readonly links = PROCESS_LINKS;
  protected readonly email = CONTACT_EMAIL;

  constructor() {
    setPageSeo(PAGE_SEO.process);
  }
}
