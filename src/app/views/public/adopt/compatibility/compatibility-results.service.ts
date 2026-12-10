import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { EMPTY, map, Observable, of, tap } from 'rxjs';
import { EMPTY_FILTERS } from '../catalog/catalog-filters/filter-params';
import {
  CatRecommendation,
  PublicCat,
  PublicCatsService,
} from '../../../../shared/cats/public-cats.service';
import {
  Answers,
  EMPTY_ANSWERS,
  hasScoringPreferences,
  QuestionKey,
  requestedCompatibility,
  toRecommendationRequest,
} from './recommendation-request';

export const MAX_RESULTS = 3;
export const ANSWERS_STORAGE_KEY = 'compatibility-answers';

export interface CompatibilityResult {
  answers: Answers;
  items: CatRecommendation[] | null;
}

@Injectable({ providedIn: 'root' })
export class CompatibilityResultsService {
  private readonly publicCats = inject(PublicCatsService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly result = signal<CompatibilityResult | null>(null);

  submit(answers: Answers): Observable<CompatibilityResult> {
    this.saveAnswers(answers);
    return this.fetch(answers);
  }

  load(): Observable<CompatibilityResult> {
    const current = this.result();
    if (current) {
      return of(current);
    }
    const answers = this.storedAnswers();
    return answers ? this.fetch(answers) : EMPTY;
  }

  // Al servidor no hi ha emmagatzematge: la decisió es pren al navegador.
  hasStoredAnswers(): boolean {
    return !this.browser || !!this.storedAnswers();
  }

  clear(): void {
    this.result.set(null);
    this.storage()?.removeItem(ANSWERS_STORAGE_KEY);
  }

  getFallbackCats(answers: Answers): Observable<PublicCat[]> {
    return this.publicCats
      .getCats({
        ...EMPTY_FILTERS,
        compatible: requestedCompatibility(answers),
        page: 1,
        pageSize: MAX_RESULTS,
        sort: 'urgent',
      })
      .pipe(map(({ items }) => items));
  }

  private fetch(answers: Answers): Observable<CompatibilityResult> {
    const request = toRecommendationRequest(answers);
    const items$: Observable<CatRecommendation[] | null> = hasScoringPreferences(request)
      ? this.publicCats.getRecommendations(request).pipe(map(({ items }) => items))
      : of(null);

    return items$.pipe(
      map((items) => ({ answers, items })),
      tap((result) => this.result.set(result)),
    );
  }

  private storage(): Storage | null {
    try {
      return this.browser ? sessionStorage : null;
    } catch {
      return null;
    }
  }

  private saveAnswers(answers: Answers): void {
    try {
      this.storage()?.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Sense emmagatzematge disponible: es perd només la recàrrega.
    }
  }

  private storedAnswers(): Answers | null {
    try {
      const parsed: unknown = JSON.parse(this.storage()?.getItem(ANSWERS_STORAGE_KEY) ?? 'null');
      const keys = Object.keys(EMPTY_ANSWERS) as QuestionKey[];
      const valid =
        !!parsed &&
        typeof parsed === 'object' &&
        keys.every((key) => {
          const value = (parsed as Record<string, unknown>)[key];
          return Array.isArray(value) && value.every((item) => typeof item === 'string');
        });
      return valid ? (parsed as Answers) : null;
    } catch {
      return null;
    }
  }
}
