import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Location } from '@angular/common';
import { Component, RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { PublicCatDetail } from '../../../../shared/cats/public-cats.service';
import { FROM_RESULTS_STATE } from '../compatibility/results-navigation-state';
import {
  CATALOG_PATH,
  FIND_COMPANION_RESULTS_PATH,
  PAGE_LABELS,
} from '../../../../shared/navigation/routes';
import { pageTitle } from '../../../../shared/seo/page-title';
import { CatDetail } from './cat-detail';

@Component({
  imports: [RouterOutlet],
  template: '<main id="main-content"><router-outlet /></main>',
})
class Root {}

const detail = (slug: string, name: string, pairedCat: PublicCatDetail['pairedCat'] = null) =>
  ({
    slug,
    name,
    gender: 'female',
    ageLabel: '1 any',
    isUrgent: false,
    compatibleWithCats: 'unknown',
    compatibleWithDogs: 'unknown',
    compatibleWithChildren: 'unknown',
    characteristics: [],
    story: 'Història',
    specialNeeds: null,
    healthStatus: 'Sana',
    vaccinated: true,
    sterilized: true,
    images: [],
    adoptionCost: 250,
    pairedCat,
  }) as PublicCatDetail;

describe('CatDetail back to results', () => {
  let http: HttpTestingController;
  let router: Router;
  let responseInit: ResponseInit;

  async function settle(fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function open(url: string, state?: object) {
    const fixture = TestBed.createComponent(Root);
    await router.navigateByUrl(url, { state });
    await settle(fixture);
    return fixture;
  }

  const flushCat = (slug: string, cat: PublicCatDetail) =>
    http.expectOne(({ url }) => url.endsWith(`/cats/${slug}`)).flush(cat);

  const backLink = (fixture: { nativeElement: HTMLElement }) =>
    fixture.nativeElement.querySelector<HTMLAnchorElement>('.cat-detail__back');

  beforeEach(() => {
    responseInit = {};
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: `${CATALOG_PATH.slice(1)}/:slug`, component: CatDetail }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: RESPONSE_INIT, useValue: responseInit },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  it('is hidden when the cat is reached from anywhere but the results', async () => {
    const fixture = await open(`${CATALOG_PATH}/mia`);
    flushCat('mia', detail('mia', 'Mia'));
    await settle(fixture);

    expect(fixture.nativeElement.querySelector('app-breadcrumb')).not.toBeNull();
    expect(backLink(fixture)).toBeNull();
  });

  it('replaces the breadcrumb with a link back to the results when coming from them', async () => {
    const fixture = await open(`${CATALOG_PATH}/mia`, FROM_RESULTS_STATE);
    flushCat('mia', detail('mia', 'Mia'));
    await settle(fixture);

    const link = backLink(fixture)!;
    expect(link.textContent).toContain('Tornar als resultats');
    expect(link.getAttribute('href')).toBe(FIND_COMPANION_RESULTS_PATH);
    expect(fixture.nativeElement.querySelector('app-breadcrumb')).toBeNull();
  });

  it('keeps the link when moving to the partner cat', async () => {
    const partner = { slug: 'leo', name: 'Leo', gender: 'male', coverImageUrl: null };
    const fixture = await open(`${CATALOG_PATH}/mia`, FROM_RESULTS_STATE);
    flushCat('mia', detail('mia', 'Mia', partner as PublicCatDetail['pairedCat']));
    await settle(fixture);

    const pairedLink: HTMLAnchorElement = fixture.nativeElement.querySelector('a.paired-cat');
    expect(pairedLink.textContent).toMatch(/Adopció conjunta amb\s+Leo/);
    expect(pairedLink.textContent).not.toContain('Veure detalls');
    expect(pairedLink.hasAttribute('aria-label')).toBe(false);
    expect(pairedLink.querySelector('.paired-cat__arrow')?.getAttribute('aria-hidden')).toBe(
      'true',
    );

    pairedLink.click();
    await settle(fixture);
    flushCat('leo', detail('leo', 'Leo'));
    await settle(fixture);

    expect(router.url).toBe(`${CATALOG_PATH}/leo`);
    expect(TestBed.inject(Location).getState()).toMatchObject(FROM_RESULTS_STATE);
    expect(backLink(fixture)).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-breadcrumb')).toBeNull();
  });

  it('shows the 404 page with its status, title, focus and noindex for a missing cat', async () => {
    const fixture = await open(`${CATALOG_PATH}/nobody`);
    http
      .expectOne(({ url }) => url.endsWith('/cats/nobody'))
      .flush(null, { status: 404, statusText: 'Not Found' });
    await settle(fixture);
    const meta = TestBed.inject(Meta);
    const element = fixture.nativeElement as HTMLElement;
    const heading = element.querySelector<HTMLElement>('app-not-found-page h1')!;

    expect(heading.textContent).toBe('Aquesta pàgina no existeix');
    expect(element.querySelectorAll('h1')).toHaveLength(1);
    expect(document.activeElement).toBe(heading);
    expect(TestBed.inject(Title).getTitle()).toBe(pageTitle(PAGE_LABELS.notFound));
    expect(router.url).toBe(`${CATALOG_PATH}/nobody`);
    expect(responseInit.status).toBe(404);
    expect(meta.getTag("name='robots'")?.content).toBe('noindex');

    fixture.destroy();

    expect(meta.getTag("name='robots'")).toBeNull();
  });

  it('does not show the 404 page when the server fails, and lets the visitor retry', async () => {
    const fixture = await open(`${CATALOG_PATH}/mia`);
    http
      .expectOne(({ url }) => url.endsWith('/cats/mia'))
      .flush(null, { status: 500, statusText: 'Server Error' });
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-not-found-page')).toBeNull();
    expect(responseInit.status).not.toBe(404);

    element.querySelector<HTMLButtonElement>('button.btn--secondary')!.click();
    flushCat('mia', detail('mia', 'Mia'));
    await settle(fixture);

    expect(element.querySelector('h1')?.textContent).toContain('Mia');
  });

  it('describes the cat without its story, however long', async () => {
    const fixture = await open(`${CATALOG_PATH}/mia`);
    flushCat('mia', { ...detail('mia', 'Mia'), story: 'Una història llarga. '.repeat(50) });
    await settle(fixture);
    const meta = TestBed.inject(Meta);
    const description = 'Coneix la Mia, una gata en adopció a Sa Gatonera, a Blanes (1 any).';

    expect(meta.getTag("name='description'")?.content).toBe(description);
    expect(meta.getTag("property='og:description'")?.content).toBe(description);
  });

  it('stays indexable when the cat exists', async () => {
    const fixture = await open(`${CATALOG_PATH}/mia`);
    flushCat('mia', detail('mia', 'Mia'));
    await settle(fixture);

    expect(responseInit.status).toBeUndefined();
    expect(TestBed.inject(Meta).getTag("name='robots'")).toBeNull();
  });
});
