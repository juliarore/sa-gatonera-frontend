import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GENDER_LABELS } from '../../../../../shared/cats/cat.constants';
import { toCoverPhoto } from '../../../../../shared/cats/cat-cover-photo';
import { PublicPairedCat } from '../../../../../shared/cats/public-cats.service';
import { ResponsiveImage } from '../../../../../shared/components/responsive-image/responsive-image';
import { PAIRED_CAT_IMAGE_SIZES } from '../../../../../shared/components/responsive-image/image-sizes.constants';
import { CATALOG_PATH } from '../../../../../shared/navigation/routes';

@Component({
  imports: [NgTemplateOutlet, ResponsiveImage, RouterLink],
  selector: 'app-paired-cat',
  templateUrl: './paired-cat.html',
  styleUrl: './paired-cat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PairedCat {
  readonly cat = input.required<PublicPairedCat>();
  readonly linkState = input<object | null>(null);
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly catalogPath = CATALOG_PATH;
  protected readonly genderLabels = GENDER_LABELS;
  protected readonly imageSizes = PAIRED_CAT_IMAGE_SIZES;
  protected readonly image = computed(() => toCoverPhoto(this.cat(), ''));
}
