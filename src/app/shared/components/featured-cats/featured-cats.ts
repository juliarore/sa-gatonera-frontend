import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatCard } from '../cat-card/cat-card';
import { toCatCardImage } from '../../cats/cat-cover-photo';
import { PublicCat, PublicCatsService } from '../../cats/public-cats.service';
import { CATALOG_PATH } from '../../navigation/routes';
import { FadeIn } from '../../motion/fade-in';
import { CATALOG_INTRO, ALL_CATS_LABEL } from '../../cats/cat.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

type LoadState = 'loading' | 'ready' | 'hidden';

@Component({
  imports: [CatCard, FadeIn, RouterLink],
  selector: 'app-featured-cats',
  templateUrl: './featured-cats.html',
  styleUrl: './featured-cats.scss',
})
export class FeaturedCats {
  protected readonly allCatsLabel = ALL_CATS_LABEL;
  protected readonly intro = CATALOG_INTRO;
  readonly divider = input(false, { transform: booleanAttribute });
  readonly fadeIn = input(false, { transform: booleanAttribute });

  private readonly publicCats = inject(PublicCatsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly catalogPath = CATALOG_PATH;
  protected readonly state = signal<LoadState>('loading');
  private readonly cats = signal<PublicCat[]>([]);

  protected readonly cards = computed(() =>
    this.cats().map((cat) => ({
      ...cat,
      image: toCatCardImage(cat),
      link: [CATALOG_PATH, cat.slug],
    })),
  );

  constructor() {
    afterNextRender(() => {
      this.publicCats
        .getFeaturedCats()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (cats) => {
            this.cats.set(cats);
            this.state.set(cats.length > 0 ? 'ready' : 'hidden');
          },
          error: () => this.state.set('hidden'),
        });
    });
  }
}
