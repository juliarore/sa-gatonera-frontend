import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { HOME_PATH } from '../../../../shared/navigation/routes';
import {
  CONDITIONS_IMAGES,
  CONDITIONS_LINKS,
  CONDITIONS_PHOTO_SIZES,
} from './conditions.constants';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: 'Inici', link: HOME_PATH },
  { label: "Condicions d'adopció" },
];

const DESCRIPTION =
  "Condicions per adoptar un gat de Sa Gatonera: què cal tenir en compte, què inclou l'adopció, el cost i el seguiment posterior.";

@Component({
  selector: 'app-adoption-conditions-page',
  imports: [Breadcrumb, ResponsiveImage, RouterLink],
  templateUrl: './conditions.html',
  styleUrl: './conditions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionConditionsPage {
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = CONDITIONS_IMAGES;
  protected readonly links = CONDITIONS_LINKS;
  protected readonly photoSizes = CONDITIONS_PHOTO_SIZES;

  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: DESCRIPTION });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }
}
