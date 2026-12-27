import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PublicCat } from '../../../../../shared/cats/public-cats.service';
import { ANSWERS_STORAGE_KEY, CompatibilityResultsService } from '../compatibility-results.service';
import { EMPTY_ANSWERS } from '../recommendation-request';
import { Results } from './results';

const ANSWERS = { ...EMPTY_ANSWERS, gender: ['female'] };

const cat = (slug: string, name: string) =>
  ({
    id: slug,
    slug,
    name,
    gender: 'female',
    ageLabel: '1 any',
    isUrgent: false,
    hasJointAdoption: false,
    compatibleWithCats: 'unknown',
    compatibleWithDogs: 'unknown',
    compatibleWithChildren: 'unknown',
    characteristics: [],
    coverImageUrl: null,
    coverImageAlt: null,
  }) as unknown as PublicCat;

const recommendation = (slug: string, name: string, score: number) => ({
  cat: cat(slug, name),
  pairedCat: null,
  score,
  reasons: [{ code: 'gender' }],
});

describe('Results', () => {
  let http: HttpTestingController;
  let service: CompatibilityResultsService;
  let stacked: boolean;

  function render() {
    const fixture = TestBed.createComponent(Results);
    fixture.detectChanges();
    return fixture;
  }

  const text = (fixture: { nativeElement: HTMLElement }) =>
    fixture.nativeElement.textContent!.replace(/\s+/g, ' ');

  beforeEach(() => {
    sessionStorage.clear();
    stacked = false;
    vi.stubGlobal('matchMedia', () => ({
      matches: stacked,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    Object.defineProperty(document, 'fonts', {
      value: { ready: Promise.resolve() },
      configurable: true,
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(CompatibilityResultsService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    http.verify();
  });

  it('shows the recommendations held in memory without calling the API', () => {
    service.result.set({
      answers: ANSWERS,
      items: [recommendation('mia', 'Mia', 90), recommendation('nora', 'Nora', 70)],
    });
    const fixture = render();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Podria ser');
    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(2);
    expect(text(fixture)).toContain('90 %');
  });

  describe('rows of tags', () => {
    const withTags = (slug: string, pairedCat: unknown = null) => ({
      ...recommendation(slug, slug, 80),
      cat: { ...cat(slug, slug), characteristics: [{ id: '1', code: 'a', label: 'Dòcil' }] },
      pairedCat,
    });
    const partner = { slug: 'leo', name: 'Leo', gender: 'male', coverImageUrl: null };
    const rows = (count: number) => {
      const items = [withTags('a', partner), withTags('b'), withTags('c')].slice(0, count);
      service.result.set({ answers: ANSWERS, items: items as never });
      const fixture = render();
      const lists = [...fixture.nativeElement.querySelectorAll('.cat-card__tags')] as HTMLElement[];
      return lists.map((list) => list.style.getPropertyValue('--tag-rows'));
    };

    it('limits every card of the carousel to two measured rows, with or without a partner', () => {
      expect(rows(3)).toEqual(['2', '2', '2']);
    });

    it('keeps two measured rows when one or two results sit side by side', () => {
      expect(rows(1)).toEqual(['2']);
      expect(rows(2)).toEqual(['2', '2']);
    });

    it('leaves the catalog default (no measured rows) in the mobile stack', () => {
      stacked = true;

      expect(rows(3)).toEqual(['', '', '']);
      expect(rows(1)).toEqual(['']);
    });
  });

  it('falls back to the catalog when there are no recommendations', () => {
    service.result.set({ answers: ANSWERS, items: [] });
    const fixture = render();

    http.expectOne(({ url }) => url.endsWith('/cats')).flush({ items: [cat('lia', 'Lia')] });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('No hem trobat');
    expect(text(fixture)).toContain('Cap gat encaixa amb totes');
    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(1);
    expect(text(fixture)).not.toContain('%');
  });

  it('shows the filler cats at 100 % when no preference is scored', () => {
    service.result.set({
      answers: { ...EMPTY_ANSWERS, age: ['any'], dogs: ['yes'] },
      items: ['lia', 'mia', 'nora'].map((slug) => recommendation(slug, slug, 100)),
    });
    const fixture = render();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('esperen una família');
    expect(text(fixture)).not.toContain('Cap gat encaixa');
    expect(fixture.nativeElement.querySelectorAll('app-score-bar')).toHaveLength(3);
    expect(text(fixture)).toContain('100 %');
  });

  it('does not ask the catalog when the filler comes back empty', () => {
    service.result.set({ answers: EMPTY_ANSWERS, items: [] });
    const fixture = render();

    http.expectNone(({ url }) => url.endsWith('/cats'));
    expect(text(fixture)).toContain('Cap gat coincideix amb les teves preferències');
  });

  it('shows the empty screen when not even the catalog has cats', () => {
    service.result.set({ answers: ANSWERS, items: [] });
    const fixture = render();

    http.expectOne(({ url }) => url.endsWith('/cats')).flush({ items: [] });
    fixture.detectChanges();

    expect(text(fixture)).toContain('Cap gat coincideix amb les teves preferències');
    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(0);
  });

  it('shows an error and retries when the service fails', () => {
    service.result.set({ answers: ANSWERS, items: [] });
    const fixture = render();

    http
      .expectOne(({ url }) => url.endsWith('/cats'))
      .flush('error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    fixture.nativeElement.querySelector('[role="alert"] button').click();
    http.expectOne(({ url }) => url.endsWith('/cats')).flush({ items: [cat('lia', 'Lia')] });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(1);
  });

  it('asks the recommender again with the stored answers after a reload', () => {
    sessionStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(ANSWERS));
    const fixture = render();

    expect(text(fixture)).toContain('Carregant');
    const request = http.expectOne(({ url }) => url.endsWith('/cats/recommendations'));
    expect(request.request.body).toEqual({ gender: 'female' });
    request.flush({ items: [recommendation('mia', 'Mia', 80)] });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(1);
    expect(service.result()?.answers).toEqual(ANSWERS);
  });

  it('does nothing without a result nor stored answers', () => {
    const fixture = render();

    expect(text(fixture)).toContain('Carregant');
    expect(fixture.nativeElement.querySelectorAll('app-cat-card')).toHaveLength(0);
  });

  it('forgets the answers when repeating the questionnaire', () => {
    sessionStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(ANSWERS));
    service.result.set({ answers: ANSWERS, items: [recommendation('mia', 'Mia', 80)] });
    const fixture = render();

    fixture.nativeElement.querySelector('.results__repeat').click();

    expect(service.result()).toBeNull();
    expect(sessionStorage.getItem(ANSWERS_STORAGE_KEY)).toBeNull();
  });
});
