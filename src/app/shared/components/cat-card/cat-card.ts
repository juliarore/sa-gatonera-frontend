import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GENDER_LABELS, JOINT_ADOPTION_LABEL, URGENT_LABEL } from '../../cats/cat.constants';
import { catTags } from '../../cats/cat-tags';
import { CatPhoto } from '../../cats/cat-photo';
import { CatCharacteristic, CatGender, Compatibility } from '../../cats/cat.models';
import { ResponsiveImage } from '../responsive-image/responsive-image';
import { CAT_CARD_IMAGE_SIZES } from '../responsive-image/image-sizes.constants';
import { fitTags } from './fit-tags';
import { withPreposition } from '../../text/catalan-preposition';

const IMAGE_WIDTH = 822;
const IMAGE_HEIGHT = 500;

@Component({
  imports: [NgTemplateOutlet, ResponsiveImage, RouterLink],
  selector: 'app-cat-card',
  templateUrl: './cat-card.html',
  styleUrl: './cat-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatCard {
  readonly name = input.required<string>();
  readonly gender = input.required<CatGender>();
  readonly age = input.required<string>();
  readonly link = input.required<string | readonly unknown[]>();
  readonly characteristics = input<readonly CatCharacteristic[]>([]);
  readonly compatibleWithCats = input<Compatibility | null>(null);
  readonly compatibleWithDogs = input<Compatibility | null>(null);
  readonly compatibleWithChildren = input<Compatibility | null>(null);
  readonly image = input<CatPhoto | null>(null);
  readonly tags = input<readonly string[] | null>(null);
  readonly tagRows = input<number | null>(null);
  readonly isUrgent = input(false, { transform: booleanAttribute });
  readonly isJointAdoption = input(false, { transform: booleanAttribute });
  readonly eager = input(false, { transform: booleanAttribute });
  readonly linkState = input<object | null>(null);
  readonly linkOnly = input(false, { transform: booleanAttribute });

  protected readonly genderLabels = GENDER_LABELS;
  protected readonly detailsLabel = computed(() => `Veure detalls ${withPreposition(this.name())}`);
  protected readonly urgentLabel = URGENT_LABEL;
  protected readonly jointAdoptionLabel = JOINT_ADOPTION_LABEL;
  protected readonly imageWidth = IMAGE_WIDTH;
  protected readonly imageHeight = IMAGE_HEIGHT;
  protected readonly imageSizes = CAT_CARD_IMAGE_SIZES;

  protected readonly allTags = computed(
    () =>
      this.tags() ??
      catTags({
        compatibleWithCats: this.compatibleWithCats(),
        compatibleWithDogs: this.compatibleWithDogs(),
        compatibleWithChildren: this.compatibleWithChildren(),
        characteristics: this.characteristics(),
      }),
  );
  private readonly tagList = viewChild<ElementRef<HTMLElement>>('tagList');
  private readonly fitCount = signal<number | null>(null);
  protected readonly shownCount = computed(() => {
    const total = this.allTags().length;
    return this.tagRows() === null ? total : (this.fitCount() ?? total);
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const list = this.tagList()?.nativeElement;
      if (!list || this.tagRows() === null) {
        return;
      }
      const observer = new ResizeObserver(() => this.fitTagList(list));
      observer.observe(list);
      void document.fonts.ready.then(() => this.fitTagList(list));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private fitTagList(list: HTMLElement): void {
    const rows = this.tagRows();
    if (rows === null) {
      return;
    }
    const widths = Array.from(list.children, (item) => (item as HTMLElement).offsetWidth + 1);
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    this.fitCount.set(fitTags(widths, list.clientWidth, gap, rows));
  }
}
