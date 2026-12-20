import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb';
import { FeaturedCats } from '../../../../shared/components/featured-cats/featured-cats';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { FadeIn } from '../../../../shared/motion/fade-in';
import { HOME_PATH } from '../../../../shared/navigation/routes';
import { CONTACT_EMAIL } from '../../../../shared/navigation/social-links';
import { PROCESS_IMAGES, PROCESS_LINKS } from './process.constants';
import { setPageDescription } from '../../../../shared/seo/page-description';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: 'Inici', link: HOME_PATH },
  { label: "Procés d'adopció" },
];

const DESCRIPTION =
  "Com funciona el procés d'adopció de Sa Gatonera, des del primer contacte fins a la formalització de l'adopció.";

@Component({
  selector: 'app-adoption-process-page',
  imports: [Breadcrumb, FeaturedCats, ResponsiveImage, FadeIn, RouterLink],
  templateUrl: './process.html',
  styleUrl: './process.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionProcessPage {
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = PROCESS_IMAGES;
  protected readonly links = PROCESS_LINKS;
  protected readonly email = CONTACT_EMAIL;

  constructor() {
    setPageDescription(DESCRIPTION);
  }
}
