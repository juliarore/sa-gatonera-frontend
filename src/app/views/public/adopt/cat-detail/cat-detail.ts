import { DOCUMENT, isPlatformServer, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  Injector,
  makeStateKey,
  PLATFORM_ID,
  runInInjectionContext,
  signal,
  TransferState,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  filter,
  map,
  Observable,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { MAIN_CONTENT_ID } from '../../../../core/page-focus.service';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb';
import { GENDER_LABELS } from '../../../../shared/cats/cat.constants';
import { catTags } from '../../../../shared/cats/cat-tags';
import { PublicCatDetail, PublicCatsService } from '../../../../shared/cats/public-cats.service';
import { cameFromResults, FROM_RESULTS_STATE } from '../compatibility/results-navigation-state';
import {
  CATALOG_PATH,
  FIND_COMPANION_RESULTS_PATH,
  HOME_PATH,
  PAGE_LABELS,
} from '../../../../shared/navigation/routes';
import { catOgImage } from '../../../../shared/seo/cat-og-image';
import { catSeoDescription } from '../../../../shared/seo/cat-description';
import { setPageSeo } from '../../../../shared/seo/page-seo';
import { NotFoundPage } from '../../not-found/not-found';
import { AdoptionForm } from './adoption-form/adoption-form';
import { CatGallery } from './cat-gallery/cat-gallery';
import { PairedCat } from './paired-cat/paired-cat';
import { RETRY_LABEL } from '../../../../shared/text/ui-text.constants';
import { pageTitle } from '../../../../shared/seo/page-title';

type CatFailure = 'not-found' | 'error';
type CatResult = PublicCatDetail | CatFailure;

const FAILURE_TITLES: Record<CatFailure, string> = {
  'not-found': pageTitle(PAGE_LABELS.notFound),
  error: catPageTitle('Error en carregar el gat'),
};

const ADOPTION_COST_INFO =
  "El cost inclou les revisions veterinàries, les desparasitacions, les vacunes, els tests de leucèmia i immunodeficiència felina, el microxip i la cartilla sanitària, així com l'esterilització a partir dels 6 mesos.";
const COST_FORMAT = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

function catPageTitle(prefix: string): string {
  return pageTitle(`${prefix} | ${PAGE_LABELS.catalog}`);
}

@Component({
  imports: [AdoptionForm, Breadcrumb, CatGallery, NotFoundPage, PairedCat, RouterLink],
  selector: 'app-cat-detail',
  templateUrl: './cat-detail.html',
  styleUrl: './cat-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly publicCats = inject(PublicCatsService);
  private readonly transferState = inject(TransferState);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));
  private readonly reload = new BehaviorSubject<void>(undefined);
  private readonly destroyRef = inject(DestroyRef);
  private restored = false;

  protected readonly retryLabel = RETRY_LABEL;
  protected readonly resultsPath = FIND_COMPANION_RESULTS_PATH;
  protected readonly resultsState = FROM_RESULTS_STATE;
  protected readonly fromResults = signal(
    cameFromResults(this.router.currentNavigation()?.extras.state),
  );
  protected readonly genderLabels = GENDER_LABELS;
  protected readonly costInfo = ADOPTION_COST_INFO;
  protected readonly result = signal<CatResult | null>(null);

  protected readonly cat = computed(() => {
    const result = this.result();
    return typeof result === 'object' ? result : null;
  });
  protected readonly breadcrumb = computed<BreadcrumbItem[]>(() => [
    { label: PAGE_LABELS.home, link: HOME_PATH },
    { label: PAGE_LABELS.catalog, link: CATALOG_PATH },
    { label: this.cat()?.name ?? '' },
  ]);
  protected readonly tags = computed(() => {
    const cat = this.cat();
    return cat ? catTags(cat) : [];
  });
  protected readonly healthChecks = computed(() => {
    const cat = this.cat();
    if (!cat) {
      return [];
    }
    const female = cat.gender === 'female';
    return [
      cat.vaccinated && (female ? 'Vacunada' : 'Vacunat'),
      cat.sterilized && (female ? 'Esterilitzada' : 'Esterilitzat'),
    ].filter((label) => label !== false);
  });
  protected readonly cost = computed(() => COST_FORMAT.format(this.cat()?.adoptionCost ?? 0));

  constructor() {
    afterNextRender(() => {
      this.fromResults.set(this.arrivedFromResults());
      this.router.events
        .pipe(
          filter((event) => event instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.fromResults.set(this.arrivedFromResults()));
    });

    combineLatest([
      this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
      this.reload,
    ])
      .pipe(
        switchMap(([slug]) => this.load(slug)),
        takeUntilDestroyed(),
      )
      .subscribe((result) => this.show(result));
  }

  private arrivedFromResults(): boolean {
    const state = this.router.currentNavigation()?.extras.state ?? this.location.getState();
    return cameFromResults(state);
  }

  protected retry(): void {
    this.reload.next();
  }

  private load(slug: string): Observable<CatResult> {
    const key = makeStateKey<CatResult>(`cat-${slug}`);
    const stored = this.transferState.get(key, null);
    if (stored) {
      this.transferState.remove(key);
      this.restored = true;
      return of(stored);
    }

    this.result.set(null);
    return this.publicCats.getCat(slug).pipe(
      catchError((error: HttpErrorResponse) =>
        of<CatResult>(error.status === 404 ? 'not-found' : 'error'),
      ),
      tap((result) => {
        if (this.isServer) {
          this.transferState.set(key, result);
        }
      }),
    );
  }

  private show(result: CatResult): void {
    const shouldFocusHeading = !this.restored && this.headingHasFocus();
    this.restored = false;
    this.result.set(result);

    if (typeof result === 'string') {
      this.title.setTitle(FAILURE_TITLES[result]);
      this.meta.removeTag("name='description'");
    } else {
      this.title.setTitle(catPageTitle(result.name));
      runInInjectionContext(this.injector, () =>
        setPageSeo({ description: catSeoDescription(result), image: catOgImage(result) }),
      );
    }

    if (shouldFocusHeading) {
      afterNextRender(
        () => {
          const heading = this.document.querySelector<HTMLElement>(`#${MAIN_CONTENT_ID} h1`);
          heading?.setAttribute('tabindex', '-1');
          heading?.focus();
        },
        { injector: this.injector },
      );
    }
  }

  private headingHasFocus(): boolean {
    if (this.isServer) {
      return false;
    }
    const active = this.document.activeElement;
    return (
      active === this.document.body || active?.id === MAIN_CONTENT_ID || active?.tagName === 'H1'
    );
  }
}
