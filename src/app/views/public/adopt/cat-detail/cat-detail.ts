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
import { cameFromResults, FROM_RESULTS_STATE } from '../../../../shared/navigation/results-origin';
import {
  CATALOG_PATH,
  FIND_COMPANION_RESULTS_PATH,
  HOME_PATH,
} from '../../../../shared/navigation/routes';
import { AdoptionForm } from './adoption-form/adoption-form';
import { CatGallery } from './cat-gallery/cat-gallery';
import { PairedCat } from './paired-cat/paired-cat';

type CatResult = PublicCatDetail | 'not-found' | 'error';

const CATALOG_LABEL = 'Gats en adopció';
const DESCRIPTION_WORDS = 25;
const ADOPTION_COST_INFO =
  "El cost inclou les revisions veterinàries, les desparasitacions, les vacunes, els tests de leucèmia i immunodeficiència felina, el microxip i la cartilla sanitària, així com l'esterilització a partir dels 6 mesos.";
const COST_FORMAT = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

function pageTitle(prefix: string): string {
  return `${prefix} | ${CATALOG_LABEL} | Sa Gatonera Blanes`;
}

function summarize(text: string): string {
  const words = text.trim().split(/\s+/);
  return words.length > DESCRIPTION_WORDS
    ? `${words.slice(0, DESCRIPTION_WORDS).join(' ')}…`
    : words.join(' ');
}

@Component({
  imports: [AdoptionForm, Breadcrumb, CatGallery, PairedCat, RouterLink],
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

  protected readonly catalogPath = CATALOG_PATH;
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
    { label: 'Inici', link: HOME_PATH },
    { label: CATALOG_LABEL, link: CATALOG_PATH },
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
    // L'estat de navegació només existeix al navegador: es llegeix després de la hidratació.
    afterNextRender(() => {
      this.fromResults.set(this.cameFromResults());
      this.router.events
        .pipe(
          filter((event) => event instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.fromResults.set(this.cameFromResults()));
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

    this.destroyRef.onDestroy(() => this.meta.removeTag("name='description'"));
  }

  private cameFromResults(): boolean {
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
    const focusHeading = !this.restored && this.headingHasFocus();
    this.restored = false;
    this.result.set(result);

    if (result === 'not-found') {
      this.title.setTitle(pageTitle('Gat no disponible'));
      this.meta.removeTag("name='description'");
    } else if (result === 'error') {
      this.title.setTitle(pageTitle('Error en carregar el gat'));
      this.meta.removeTag("name='description'");
    } else {
      this.title.setTitle(pageTitle(result.name));
      this.meta.updateTag({ name: 'description', content: summarize(result.story) });
    }

    if (focusHeading) {
      afterNextRender(
        () => this.document.querySelector<HTMLElement>(`#${MAIN_CONTENT_ID} h1`)?.focus(),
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
