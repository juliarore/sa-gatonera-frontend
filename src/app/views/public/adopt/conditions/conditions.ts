import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { HOME_PATH, PAGE_LABELS } from '../../../../shared/navigation/routes';
import { FadeIn } from '../../../../shared/motion/fade-in';
import {
  CONDITIONS_IMAGES,
  CONDITIONS_LINKS,
  CONDITIONS_PHOTO_SIZES,
} from './conditions.constants';
import { PAGE_SEO } from '../../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../../shared/seo/page-seo';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: PAGE_LABELS.home, link: HOME_PATH },
  { label: PAGE_LABELS.adoptionConditions },
];

@Component({
  selector: 'app-adoption-conditions-page',
  imports: [Breadcrumb, FadeIn, ResponsiveImage, RouterLink],
  templateUrl: './conditions.html',
  styleUrl: './conditions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionConditionsPage {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = CONDITIONS_IMAGES;
  protected readonly links = CONDITIONS_LINKS;
  protected readonly photoSizes = CONDITIONS_PHOTO_SIZES;

  constructor() {
    setPageSeo(PAGE_SEO.conditions);
  }
}
