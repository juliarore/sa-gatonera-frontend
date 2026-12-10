import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { imageUrl } from '../../../../../shared/cats/image-url';
import { PublicPairedCat } from '../../../../../shared/cats/public-cats.service';
import { CATALOG_PATH } from '../../../../../shared/navigation/routes';

@Component({
  imports: [NgTemplateOutlet, RouterLink],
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
  protected readonly image = computed(() => {
    const coverImageUrl = this.cat().coverImageUrl;
    return coverImageUrl ? imageUrl(coverImageUrl) : null;
  });
}
