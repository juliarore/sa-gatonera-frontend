import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { PublicCatsService } from '../../../../../shared/cats/public-cats.service';
import { Breadcrumb, BreadcrumbItem } from '../../../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../../../shared/components/responsive-image/responsive-image';
import { focusHeading } from '../../../../../core/focus-heading';
import {
  FIND_COMPANION_RESULTS_PATH,
  HOME_PATH,
  PAGE_LABELS,
} from '../../../../../shared/navigation/routes';
import { PAGE_SEO } from '../../../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../../../shared/seo/page-seo';
import { CompatibilityResultsService } from '../compatibility-results.service';
import { ANY, Answers, EMPTY_ANSWERS } from '../recommendation-request';
import { Option, QUESTIONS } from './questions.constants';
import { RETRY_LABEL } from '../../../../../shared/text/ui-text.constants';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: PAGE_LABELS.home, link: HOME_PATH },
  { label: PAGE_LABELS.findCompanion },
];

@Component({
  selector: 'app-questionnaire',
  imports: [Breadcrumb, ResponsiveImage],
  templateUrl: './questionnaire.html',
  styleUrl: './questionnaire.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Questionnaire {
  protected readonly pageLabels = PAGE_LABELS;
  private readonly catsService = inject(PublicCatsService);
  private readonly results = inject(CompatibilityResultsService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly breadcrumb = BREADCRUMB;
  protected readonly retryLabel = RETRY_LABEL;
  protected readonly total = QUESTIONS.length;
  protected readonly step = signal(0);
  protected readonly direction = signal<'forward' | 'back' | null>(null);
  protected readonly answers = signal<Answers>(EMPTY_ANSWERS);
  protected readonly characteristics = signal<Option[] | null>(null);
  protected readonly characteristicsFailed = signal(false);
  protected readonly sending = signal(false);
  protected readonly failed = signal(false);

  protected readonly question = computed(() => QUESTIONS[this.step()]);
  protected readonly selected = computed(() => this.answers()[this.question().key]);
  protected readonly options = computed(() => {
    const { key, options } = this.question();
    return key === 'characteristics' ? [...(this.characteristics() ?? []), ...options] : options;
  });
  protected readonly isLast = computed(() => this.step() === this.total - 1);

  constructor() {
    setPageSeo(PAGE_SEO.findCompanion);
    afterNextRender(() => this.loadCharacteristics());
  }

  protected loadCharacteristics(): void {
    this.characteristicsFailed.set(false);
    this.catsService
      .getCharacteristics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) =>
          this.characteristics.set(items.map(({ code, label }) => ({ value: code, label }))),
        error: () => this.characteristicsFailed.set(true),
      });
  }

  protected retryCharacteristics(): void {
    this.loadCharacteristics();
    focusHeading(this.injector, this.heading);
  }

  protected retrySend(): void {
    this.next();
    focusHeading(this.injector, this.heading);
  }

  protected select(value: string, checked: boolean): void {
    const { key, multiple } = this.question();
    let values: readonly string[] = [value];
    if (multiple && value !== ANY) {
      const others = this.selected().filter((item) => item !== ANY && item !== value);
      values = checked ? [...others, value] : others;
    } else if (!checked) {
      values = [];
    }
    this.answers.update((answers) => ({ ...answers, [key]: values }));
    this.failed.set(false);
  }

  protected previous(): void {
    this.goTo(this.step() - 1);
  }

  protected next(event?: Event): void {
    event?.preventDefault();
    if (!this.selected().length || this.sending()) {
      return;
    }
    if (this.isLast()) {
      this.send();
    } else {
      this.goTo(this.step() + 1);
    }
  }

  private goTo(step: number): void {
    this.direction.set(step > this.step() ? 'forward' : 'back');
    this.step.set(step);
    this.failed.set(false);
    focusHeading(this.injector, this.heading);
  }

  private send(): void {
    this.sending.set(true);
    this.failed.set(false);
    this.results
      .submit(this.answers())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigateByUrl(FIND_COMPANION_RESULTS_PATH),
        error: () => {
          this.sending.set(false);
          this.failed.set(true);
        },
      });
  }
}
