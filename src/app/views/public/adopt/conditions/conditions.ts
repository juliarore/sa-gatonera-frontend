import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { PAGE_LABELS } from '../../../../shared/navigation/routes';
import { FadeIn } from '../../../../shared/motion/fade-in';
import {
  CONDITIONS_IMAGES,
  CONDITIONS_LINKS,
  CONDITIONS_PHOTO_SIZES,
} from './conditions.constants';
import { PAGE_SEO } from '../../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../../shared/seo/page-seo';
import { pageBreadcrumb } from '../../../../shared/components/breadcrumb/page-breadcrumb';
import { PAGE_HERO_IMAGE_SIZES } from '../../../../shared/components/responsive-image/image-sizes.constants';

@Component({
  selector: 'app-adoption-conditions-page',
  imports: [Breadcrumb, FadeIn, ResponsiveImage, RouterLink],
  templateUrl: './conditions.html',
  styleUrl: './conditions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionConditionsPage {
  protected readonly pageLabels = PAGE_LABELS;
  protected readonly heroSizes = PAGE_HERO_IMAGE_SIZES;
  protected readonly breadcrumb = pageBreadcrumb(PAGE_LABELS.adoptionConditions);
  protected readonly images = CONDITIONS_IMAGES;
  protected readonly links = CONDITIONS_LINKS;
  protected readonly photoSizes = CONDITIONS_PHOTO_SIZES;

  constructor() {
    setPageSeo(PAGE_SEO.conditions);
  }
}
