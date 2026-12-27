import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { PublicCat } from '../../../../shared/cats/public-cats.service';
import { ANSWERS_STORAGE_KEY, CompatibilityResultsService } from './compatibility-results.service';
import { EMPTY_ANSWERS } from './recommendation-request';
import { resultsGuard } from './results.guards';

describe('CompatibilityResultsService', () => {
  it('asks the catalog for three cats, urgent first, keeping the required compatibility', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(CompatibilityResultsService);
    const http = TestBed.inject(HttpTestingController);
    let cats: PublicCat[] | undefined;

    service
      .getFallbackCats({ ...EMPTY_ANSWERS, age: ['senior'], dogs: ['yes'], cats: ['any'] })
      .subscribe((items) => (cats = items));
    const request = http.expectOne(({ url }) => url.endsWith('/cats'));
    request.flush({ items: [] });

    expect(request.request.params.get('compatible')).toBe('dogs');
    expect(request.request.params.get('sort')).toBe('urgent');
    expect(request.request.params.get('pageSize')).toBe('3');
    expect(request.request.params.get('ageGroup')).toBeFalsy();
    expect(cats).toEqual([]);
  });

  describe('answers in the session', () => {
    const answers = { ...EMPTY_ANSWERS, gender: ['male'] };
    const recommendations = ({ url }: { url: string }) => url.endsWith('/cats/recommendations');

    beforeEach(() => {
      sessionStorage.clear();
      TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      });
    });

    it('stores only the answers when they are submitted', () => {
      const service = TestBed.inject(CompatibilityResultsService);

      service.submit(answers).subscribe();
      TestBed.inject(HttpTestingController).expectOne(recommendations).flush({ items: [] });

      expect(JSON.parse(sessionStorage.getItem(ANSWERS_STORAGE_KEY)!)).toEqual(answers);
      expect(service.result()).toEqual({ answers, items: [] });
    });

    it('asks the recommender even when no preference is scored', () => {
      const service = TestBed.inject(CompatibilityResultsService);

      service.submit(EMPTY_ANSWERS).subscribe();
      const request = TestBed.inject(HttpTestingController).expectOne(recommendations);
      request.flush({ items: [] });

      expect(request.request.body).toEqual({});
    });

    it('loads the result in memory before the stored answers', () => {
      sessionStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
      const service = TestBed.inject(CompatibilityResultsService);
      const result = { answers: EMPTY_ANSWERS, items: [] };
      service.result.set(result);
      let loaded: unknown;

      service.load().subscribe((value) => (loaded = value));

      expect(loaded).toBe(result);
    });

    it('ignores malformed stored answers', () => {
      sessionStorage.setItem(ANSWERS_STORAGE_KEY, '{"age":"kitten"}');

      expect(TestBed.inject(CompatibilityResultsService).hasStoredAnswers()).toBe(false);
    });

    it('clears the result and the stored answers', () => {
      const service = TestBed.inject(CompatibilityResultsService);
      service.submit(answers).subscribe();
      TestBed.inject(HttpTestingController).expectOne(recommendations).flush({ items: [] });

      service.clear();

      expect(service.result()).toBeNull();
      expect(sessionStorage.getItem(ANSWERS_STORAGE_KEY)).toBeNull();
    });

    it('opens the results route with a result or stored answers, otherwise redirects', () => {
      const run = () => TestBed.runInInjectionContext(() => resultsGuard({} as never, {} as never));
      const service = TestBed.inject(CompatibilityResultsService);

      const redirect = run();
      expect(redirect).toBeInstanceOf(UrlTree);
      expect(TestBed.inject(Router).serializeUrl(redirect as UrlTree)).toBe(
        '/adopta/troba-el-teu-company',
      );

      sessionStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
      expect(run()).toBe(true);

      sessionStorage.clear();
      service.result.set({ answers, items: [] });
      expect(run()).toBe(true);
    });
  });
});
