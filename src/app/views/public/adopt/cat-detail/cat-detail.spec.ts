import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { PublicCatDetail } from '../../../../shared/cats/public-cats.service';
import { FROM_RESULTS_STATE } from '../../../../shared/navigation/results-origin';
import { CATALOG_PATH, FIND_COMPANION_RESULTS_PATH } from '../../../../shared/navigation/routes';
import { CatDetail } from './cat-detail';

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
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
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: `${CATALOG_PATH.slice(1)}/:slug`, component: CatDetail }]),
        provideHttpClient(),
        provideHttpClientTesting(),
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
});
