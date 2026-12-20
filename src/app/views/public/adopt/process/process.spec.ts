import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { PublicCat, PublicCatsService } from '../../../../shared/cats/public-cats.service';
import { CONTACT_EMAIL } from '../../../../shared/navigation/social-links';
import { AdoptionProcessPage } from './process';

function text(node: Element): string {
  return node.textContent!.replace(/\s+/g, ' ').trim();
}

function featuredCat(slug: string, name: string): PublicCat {
  return {
    id: slug,
    slug,
    name,
    gender: 'female',
    ageLabel: '1 any',
    ageGroup: 'adult',
    isUrgent: false,
    hasJointAdoption: false,
    compatibleWithCats: 'yes',
    compatibleWithDogs: 'unknown',
    compatibleWithChildren: 'unknown',
    characteristics: [],
    coverImageUrl: null,
    coverImageAlt: null,
    coverImageBase: null,
    coverImageWidth: null,
    coverImageHeight: null,
  } as PublicCat;
}

const FEATURED = [
  featuredCat('mini', 'Mini'),
  featuredCat('nit', 'Nit'),
  featuredCat('lluna', 'Lluna'),
];

describe('AdoptionProcessPage', () => {
  async function create(featured: Observable<PublicCat[]> = of(FEATURED)) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PublicCatsService, useValue: { getFeaturedCats: () => featured } },
      ],
    });
    const fixture = TestBed.createComponent(AdoptionProcessPage);
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('has the expected heading outline', async () => {
    const element = await create();
    const headings = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (heading) => `${heading.tagName} ${text(heading)}`,
    );

    expect(headings).toEqual([
      "H1 Procés d'adopció",
      'H2 Consulta els gats en adopció',
      "H2 Posa't en contacte amb nosaltres",
      'H2 Valorem la compatibilitat',
      'H2 Coneix el gat',
      "H2 Formalitzem l'adopció",
      'H2 Gats que busquen una llar',
      'H3 Mini',
      'H3 Nit',
      'H3 Lluna',
    ]);
  });

  it('describes the page below the title', async () => {
    const element = await create();

    expect(text(element.querySelector('.process__intro p')!)).toBe(
      "Adoptar és una decisió important. T'expliquem com funciona el procés, des del primer contacte fins a la formalització de l'adopció.",
    );
  });

  it('labels the list of steps and the featured section', async () => {
    const element = await create();

    expect(element.querySelector('ol.steps__list')!.getAttribute('aria-label')).toBe(
      "Passos del procés d'adopció",
    );
    expect(element.querySelector('.steps')!.hasAttribute('aria-labelledby')).toBe(false);
    expect(element.querySelector('.featured__content')!.getAttribute('aria-labelledby')).toBe(
      'featured-title',
    );
  });

  it('lists the five steps in an ordered list with a decorative number', async () => {
    const element = await create();
    const items = Array.from(element.querySelectorAll('ol.steps__list > li'));

    expect(items).toHaveLength(5);
    for (const item of items) {
      expect(item.querySelectorAll('h2.steps__title')).toHaveLength(1);
      expect(item.querySelector('.steps__number')!.getAttribute('aria-hidden')).toBe('true');
      expect(text(item.querySelector('.steps__number')!)).toBe('');
    }
  });

  it('fades in every step', async () => {
    const element = await create();
    const items = Array.from(element.querySelectorAll('ol.steps__list > li'));

    expect(items.map((item) => item.classList.contains('fade-in-on-load'))).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it('keeps the literal text of every step', async () => {
    const element = await create();
    const paragraphs = Array.from(element.querySelectorAll('.steps__body p'), text);

    expect(paragraphs).toEqual([
      'Descobreix els gats que busquen una família i coneix la història, la personalitat i les necessitats de cadascun.',
      `Si t'interessa algun dels nostres gats, omple el formulari que trobaràs a la seva fitxa o escriu-nos directament a ${CONTACT_EMAIL} per iniciar el procés.`,
      'Contactem amb tu per conèixer millor el teu entorn, les teves circumstàncies i les teves expectatives, i valorar si encaixen amb les necessitats del gat.',
      "Coordinem una trobada amb la família d'acollida perquè puguis conèixer el gat en persona.",
      "Si tot encaixa, acordem com fer el pas següent. Podem formalitzar directament l'adopció o començar amb un període d'acollida preadoptiva per facilitar l'adaptació. Finalment, formalitzem l'adopció mitjançant un contracte responsable.",
    ]);
  });

  it('links to the catalog and to the contact email', async () => {
    const element = await create();
    const links = (selector: string) =>
      Array.from(element.querySelectorAll(selector), (link) => [
        text(link),
        link.getAttribute('href'),
      ]);

    expect(links('.steps a')).toEqual([
      ['gats que busquen una família', '/adopta/gats-adopcio'],
      [CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`],
    ]);
    expect(links('app-featured-cats > .featured > section > a')).toEqual([
      ['Veure tots els gats en adopció', '/adopta/gats-adopcio'],
    ]);
  });

  it('highlights the three key phrases', async () => {
    const element = await create();

    expect(Array.from(element.querySelectorAll('strong'), text)).toEqual([
      'omple el formulari',
      "període d'acollida preadoptiva",
      'contracte responsable',
    ]);
  });

  it('has no images in the body, only the decorative header photo', async () => {
    const element = await create();

    expect(element.querySelectorAll('img')).toHaveLength(1);
    expect(element.querySelectorAll('.steps img')).toHaveLength(0);
    expect(element.querySelector('.process__header img')!.getAttribute('alt')).toBe('');
    expect(element.querySelector('.process__header img')!.getAttribute('src')).toBe(
      'images/adopt/process/proces-capcalera-1774.jpg',
    );
  });

  it('ends the page with the featured cats after the steps', async () => {
    const element = await create();
    const featured = element.querySelector('app-featured-cats')!;

    expect(featured.previousElementSibling!.classList).toContain('steps');
    expect(featured.nextElementSibling).toBeNull();
    expect(featured.querySelectorAll('.featured__cards > li')).toHaveLength(3);
    expect(featured.querySelector('.featured')!.classList).toContain('featured--divider');
  });

  it('omits the featured cats when the service fails or has none', async () => {
    for (const source of [throwError(() => new Error('down')), of([])]) {
      TestBed.resetTestingModule();
      const element = await create(source);

      expect(element.querySelector('.featured')).toBeNull();
      expect(element.querySelectorAll('ol.steps__list > li')).toHaveLength(5);
    }
  });

  it('sets the meta description', async () => {
    await create();

    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      "Com funciona el procés d'adopció de Sa Gatonera, des del primer contacte fins a la formalització de l'adopció.",
    );
  });
});
