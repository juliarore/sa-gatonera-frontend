import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of, switchMap, tap } from 'rxjs';
import { PublicCat } from '../../../../../shared/cats/public-cats.service';
import { Announcer } from '../../../../../shared/components/announcer/announcer';
import { CatCard } from '../../../../../shared/components/cat-card/cat-card';
import { BELOW_TABLET_QUERY } from '../../../../../shared/navigation/breakpoints';
import { focusHeading } from '../../../../../shared/navigation/focus-heading';
import { FROM_RESULTS_STATE } from '../../../../../shared/navigation/results-origin';
import { CATALOG_PATH, FIND_COMPANION_PATH } from '../../../../../shared/navigation/routes';
import { PAGE_SEO } from '../../../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../../../shared/seo/page-seo';
import { PairedCat } from '../../cat-detail/paired-cat/paired-cat';
import {
  CompatibilityResult,
  CompatibilityResultsService,
  MAX_RESULTS,
} from '../compatibility-results.service';
import { Answers, hasScoringPreferences, toRecommendationRequest } from '../recommendation-request';
import { rotateCards, toCatalogCards, toRecommendationCards } from './result-cards';
import { ScoreBar } from './score-bar';
import { RETRY_LABEL } from '../../../../../shared/text/ui-text';
import { ALL_CATS_LABEL } from '../../../../../shared/cats/cat.constants';

const TAG_ROWS = 2;
const POSITIONS = ['center', 'left', 'right'] as const;

function isScored(answers: Answers): boolean {
  return hasScoringPreferences(toRecommendationRequest(answers));
}

@Component({
  selector: 'app-compatibility-results',
  imports: [Announcer, CatCard, NgTemplateOutlet, PairedCat, RouterLink, ScoreBar],
  templateUrl: './results.html',
  styleUrl: './results.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Results {
  protected readonly allCatsLabel = ALL_CATS_LABEL;
  private readonly results = inject(CompatibilityResultsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  private readonly result = signal<CompatibilityResult | null>(null);
  protected readonly noMatch = computed(() => this.result()?.items.length === 0);
  protected readonly fromResultsState = FROM_RESULTS_STATE;
  protected readonly tagRows = TAG_ROWS;
  protected readonly catalogPath = CATALOG_PATH;
  protected readonly retryLabel = RETRY_LABEL;
  protected readonly questionnairePath = FIND_COMPANION_PATH;

  private readonly catalogCats = signal<PublicCat[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly stacked = signal(false);
  protected readonly announcement = signal('');

  protected readonly cards = computed(() => {
    const result = this.result();
    if (!result) {
      return null;
    }
    if (result.items.length) {
      return toRecommendationCards(result.items, result.answers);
    }
    const cats = this.catalogCats();
    return cats && toCatalogCards(cats);
  });

  private readonly order = linkedSignal(() => this.cards()?.map((_, index) => index) ?? []);

  protected readonly carousel = computed(
    () => !this.stacked() && this.cards()?.length === MAX_RESULTS,
  );

  protected readonly hasPairedCat = computed(() => !!this.cards()?.some((card) => card.pairedCat));

  protected readonly title = computed(() => {
    const result = this.result();
    if (!result) {
      return 'Resultats';
    }
    if (this.noMatch() || this.cards()?.length === 0) {
      return 'No hem trobat cap coincidència';
    }
    return isScored(result.answers)
      ? 'Podria ser el teu company de vida...'
      : 'Aquests gats esperen una família';
  });

  constructor() {
    setPageSeo(PAGE_SEO.results);
    focusHeading(this.injector, this.heading);
    afterNextRender(() => this.watchLayout());

    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.results
      .load()
      .pipe(
        tap((result) => this.result.set(result)),
        switchMap(({ items, answers }) => {
          if (items.length) {
            return of(null);
          }
          return isScored(answers) ? this.results.getFallbackCats(answers) : of([]);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (cats) => this.catalogCats.set(cats),
        error: () => this.failed.set(true),
      });
  }

  protected retry(): void {
    this.load();
    focusHeading(this.injector, this.heading);
  }

  protected restart(): void {
    this.results.clear();
  }

  protected position(index: number): (typeof POSITIONS)[number] {
    return POSITIONS[this.order().indexOf(index)];
  }

  protected isFeatured(index: number): boolean {
    if (this.cards()?.length === 2) {
      return false;
    }
    return this.carousel() ? this.position(index) === 'center' : index === 0;
  }

  protected select(index: number): void {
    this.announcement.set('');
    this.rotate(this.position(index) === 'left' ? 'left' : 'right');
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>('[aria-current] .cat-card__link')
          ?.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }

  protected step(side: 'left' | 'right'): void {
    this.rotate(side);
    this.announcement.set(`Gat destacat: ${this.cards()![this.order()[0]].cat.name}`);
  }

  private rotate(side: 'left' | 'right'): void {
    this.order.update((order) => rotateCards(order, side));
  }

  private watchLayout(): void {
    const query = window.matchMedia(BELOW_TABLET_QUERY);
    const sync = () => this.stacked.set(query.matches);

    sync();
    query.addEventListener('change', sync);
    this.destroyRef.onDestroy(() => query.removeEventListener('change', sync));
  }
}
