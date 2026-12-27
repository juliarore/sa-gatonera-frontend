import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { MENU_ITEMS } from '../../../layouts/public/public-header/public-menu.constants';
import { COLLABORATE_OPTIONS } from '../../../shared/collaborate/collaborate-options.constants';
import { CollaboratePage } from './collaborate';

function text(node: Element): string {
  return node.textContent!.replace(/\s+/g, ' ').trim();
}
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';

describe('CollaboratePage', () => {
  async function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CollaboratePage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('has the expected heading outline', async () => {
    const element = await create();
    const headings = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (heading) => `${heading.tagName} ${text(heading)}`,
    );

    expect(headings).toEqual([
      'H1 Col·labora amb nosaltres',
      'H2 Fes una donació',
      'H3 Donacions econòmiques',
      'H3 Donacions materials',
      'H2 Fes-te voluntari/ària',
      'H3 Cura de les colònies',
      'H3 Rescats i atenció dels gats',
      "H3 Cases d'acollida",
      'H3 Alletament de cadells',
      'H2 Fes-te soci/sòcia',
      'H3 Una petita aportació, una gran ajuda',
    ]);
  });

  it('keeps the anchors linked from the menu and the home, each labelled by its H2', async () => {
    const element = await create();
    const sections = Array.from(element.querySelectorAll('section[id]'));
    const ids = sections.map((section) => section.id);
    const menuFragments = MENU_ITEMS.flatMap((item) =>
      item.kind === 'group' ? item.links.map((link) => link.fragment) : [],
    ).filter((fragment) => !!fragment);

    expect(ids).toEqual(['donacions', 'voluntariat', 'socis']);
    expect(menuFragments).toEqual(ids.slice(1));
    expect(COLLABORATE_OPTIONS.map((option) => option.id)).toEqual(ids);
    for (const section of sections) {
      const label = section.getAttribute('aria-labelledby');
      expect(section.querySelector(`h2#${label}`)).not.toBeNull();
    }
  });

  it('links every call to action to the contact form with its reason', async () => {
    const element = await create();
    const links = Array.from(element.querySelectorAll('a.btn'), (link) => [
      text(link),
      link.getAttribute('href'),
    ]);

    expect(links).toEqual([
      ['Fer una donació', '/contacte?reason=collaboration#formulari'],
      ['Fer-me voluntari/ària', '/contacte?reason=volunteering#formulari'],
      ['Fer-me soci/sòcia', '/contacte?reason=membership#formulari'],
    ]);
    expect(
      element
        .querySelector('#voluntariat a.btn')!
        .compareDocumentPosition(element.querySelector('#voluntariat ul')!),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows the material donations and the membership fee', async () => {
    const element = await create();

    expect(Array.from(element.querySelectorAll('#donacions li'), text)).toEqual([
      'Menjar sec i humit per a gats.',
      "Sorra i material d'higiene.",
      'Mantes i llits.',
      'Transportins i altres accessoris.',
    ]);
    expect(text(element.querySelector('#socis h3 + p')!)).toBe(
      "La quota de soci és de 30 € anuals, l'equivalent a només 2,50 € al mes.",
    );
    expect(Array.from(element.querySelectorAll('#socis h3 + p strong'), text)).toEqual([
      '30 € anuals',
    ]);
  });

  it('uses its own header photo', async () => {
    const element = await create();

    expect(element.querySelector('.collaborate__header img')!.getAttribute('src')).toBe(
      'images/collaborate/hero/collabora-capcalera-1774.jpg',
    );
  });

  it('gives every image its alternative text', async () => {
    const element = await create();
    const alts = Array.from(element.querySelectorAll('img'), (image) => image.getAttribute('alt'));

    expect(alts).toEqual([
      '',
      "Un grup de gats mengen pinso del terra de rajoles d'una terrassa.",
      'Dos gatets molt petits, un de ratllat i un de color crema amb les orelles fosques, descansen junts sobre una manta peluda blanca.',
      'Una gata de tres colors, amb el cap lleugerament girat i els ulls verds, mira a la càmera sobre una manta de pèl clar.',
      'Una gata siamesa alleta quatre cries de color crema sobre una tovallola blanca.',
      'Un gatet tricolor estirat sobre una tela grisa, mirant a la càmera, amb una joguina blava al costat.',
    ]);
  });

  it('sets the meta description', async () => {
    await create();

    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      PAGE_SEO.collaborate.description,
    );
  });
});
