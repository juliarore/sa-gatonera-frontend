import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  signal,
  viewChildren,
} from '@angular/core';
import { JOINT_ADOPTION_LABEL, URGENT_LABEL } from '../../../../../shared/cats/cat.constants';
import { CatPhoto, toCatPhoto } from '../../../../../shared/cats/cat-photo';
import { PublicCatImage } from '../../../../../shared/cats/public-cats.service';
import { Announcer } from '../../../../../shared/components/announcer/announcer';
import { ResponsiveImage } from '../../../../../shared/components/responsive-image/responsive-image';
import {
  CAT_PHOTO_IMAGE_SIZES,
  CAT_THUMB_IMAGE_SIZES,
} from '../../../../../shared/components/responsive-image/image-sizes.constants';
import { REDUCED_MOTION_QUERY } from '../../../../../shared/navigation/breakpoints';

const PHOTO_WIDTH = 1272;
const PHOTO_HEIGHT = 1000;
const THUMB_WIDTH = 204;
const THUMB_HEIGHT = 180;

type GalleryDirection = 'next' | 'prev';

@Component({
  imports: [Announcer, ResponsiveImage],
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
  protected readonly photoSizes = CAT_PHOTO_IMAGE_SIZES;
  protected readonly thumbSizes = CAT_THUMB_IMAGE_SIZES;

  protected readonly photos = computed(() => this.images().map(toCatPhoto));
  protected readonly active = linkedSignal({ source: this.photos, computation: () => 0 });
  protected readonly current = computed(() => this.photos()[this.active()]);
  protected readonly leaving = linkedSignal<CatPhoto[], CatPhoto | undefined>({
    source: this.photos,
    computation: () => undefined,
  });
  protected readonly loaded = linkedSignal({ source: this.photos, computation: () => true });
  protected readonly announcement = linkedSignal({ source: this.photos, computation: () => '' });
  protected readonly direction = signal<GalleryDirection>('next');
  protected readonly shown = computed(() =>
    [this.leaving(), this.current()].filter((photo): photo is CatPhoto => !!photo),
  );

  protected show(index: number, direction?: GalleryDirection): void {
    const count = this.photos().length;
    const next = (index + count) % count;
    if (next !== this.active()) {
      const visible = this.loaded() ? this.current() : this.leaving();
      const back = this.photos()[next] === visible;
      this.leaving.set(back ? undefined : visible);
      this.loaded.set(back);
      this.direction.set(direction ?? (next > this.active() ? 'next' : 'prev'));
    }
    this.active.set(next);
    this.announcement.set(direction ? `Foto ${next + 1} de ${count}` : '');
    this.thumbs()[next]?.nativeElement.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: this.reducedMotion ? 'auto' : 'smooth',
    });
  }

  protected async reveal(event: Event, src: string): Promise<void> {
    await (event.target as HTMLImageElement).decode?.().catch(() => undefined);
    if (src !== this.current()?.src) {
      return;
    }
    this.loaded.set(true);
    if (this.reducedMotion) {
      this.leaving.set(undefined);
    }
  }

  private get reducedMotion(): boolean {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  }
}
