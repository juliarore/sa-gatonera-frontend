import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  viewChildren,
} from '@angular/core';
import { JOINT_ADOPTION_LABEL, URGENT_LABEL } from '../../../../../shared/cats/cat.constants';
import { imageUrl } from '../../../../../shared/cats/image-url';
import { PublicCatImage } from '../../../../../shared/cats/public-cats.service';

const PHOTO_WIDTH = 1272;
const PHOTO_HEIGHT = 1000;
const THUMB_WIDTH = 204;
const THUMB_HEIGHT = 180;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

@Component({
  selector: 'app-cat-gallery',
  templateUrl: './cat-gallery.html',
  styleUrl: './cat-gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatGallery {
  readonly images = input.required<readonly PublicCatImage[]>();
  readonly isUrgent = input(false);
  readonly isJointAdoption = input(false);

  private readonly thumbs = viewChildren<ElementRef<HTMLElement>>('thumb');

  protected readonly urgentLabel = URGENT_LABEL;
  protected readonly jointAdoptionLabel = JOINT_ADOPTION_LABEL;
  protected readonly photoWidth = PHOTO_WIDTH;
  protected readonly photoHeight = PHOTO_HEIGHT;
  protected readonly thumbWidth = THUMB_WIDTH;
  protected readonly thumbHeight = THUMB_HEIGHT;

  protected readonly photos = computed(() =>
    this.images().map(({ url, alt }) => ({ src: imageUrl(url), alt })),
  );
  protected readonly active = linkedSignal({ source: this.photos, computation: () => 0 });
  protected readonly current = computed(() => this.photos()[this.active()]);

  protected show(index: number): void {
    const count = this.photos().length;
    const next = (index + count) % count;
    this.active.set(next);
    this.thumbs()[next]?.nativeElement.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'auto' : 'smooth',
    });
  }
}
