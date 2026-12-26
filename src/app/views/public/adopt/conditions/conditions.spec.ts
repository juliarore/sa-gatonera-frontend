import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AdoptionConditionsPage } from './conditions';

function text(node: Element): string {
  return node.textContent!.replace(/\s+/g, ' ').trim();
}
import { PAGE_SEO } from '../../../../shared/seo/page-seo.constants';

describe('AdoptionConditionsPage', () => {
  async function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AdoptionConditionsPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('has the expected heading outline', async () => {
    const element = await create();
    const headings = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (heading) => `${heading.tagName} ${text(heading)}`,
    );

    expect(headings).toEqual([
      "H1 Condicions d'adopció",
      "H2 Aspectes importants abans d'adoptar",
      'H3 Un entorn segur',
      'H3 Una decisió compartida',
      'H3 Un compromís a llarg termini',
      'H3 Atenció veterinària',
      "H2 Què inclou l'adopció?",
      "H2 Cost de l'adopció",
      "H2 Després de l'adopció, continuem al teu costat",
    ]);
  });

  it('labels every section after the header by its H2', async () => {
    const element = await create();
    const sections = Array.from(element.querySelectorAll('section')).slice(1);

    expect(sections).toHaveLength(4);
    for (const section of sections) {
      const label = section.getAttribute('aria-labelledby');
      expect(section.querySelector(`h2#${label}`)).not.toBeNull();
    }
  });

  it('shows four cards with a decorative icon each', async () => {
    const element = await create();
    const cards = Array.from(element.querySelectorAll('.aspects__card'));

    expect(cards).toHaveLength(4);
    for (const card of cards) {
      expect(card.querySelector('h3')).not.toBeNull();
      expect(card.querySelector('.icon')!.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('lists everything the adoption includes and the note about kittens', async () => {
    const element = await create();

    expect(Array.from(element.querySelectorAll('.included li'), text)).toEqual([
      'Revisió veterinària.',
      'Desparasitació interna i externa.',
      'Vacunació corresponent.',
      'Test de leucèmia i immunodeficiència felina (FeLV i FIV).',
      'Identificació mitjançant microxip i cartilla sanitària.',
      'Esterilització.',
    ]);
    expect(text(element.querySelector('.included__note')!)).toBe(
      "En els gatets que encara no tenen sis mesos, l'esterilització es programa quan arriben a aquesta edat i se'n fa el seguiment veterinari corresponent.",
    );
  });

  it('explains the cost and links to the contact page', async () => {
    const element = await create();

    expect(Array.from(element.querySelectorAll('.cost strong'), text)).toEqual([
      'íntegrament al centre veterinari',
      'Sa Gatonera no es queda cap import.',
      'el sexe del gat i si ja està esterilitzat',
    ]);
    expect(
      Array.from(element.querySelectorAll('.cost p a'), (link) => [
        text(link),
        link.getAttribute('href'),
      ]),
    ).toEqual([['contactar amb nosaltres', '/contacte']]);
  });

  it('keeps the sections in order, with the text before the photo', async () => {
    const element = await create();
    const sections = Array.from(element.querySelectorAll('section')).slice(1);

    expect(sections.map((section) => section.getAttribute('aria-labelledby'))).toEqual([
      'aspects-title',
      'included-title',
      'cost-title',
      'follow-up-title',
    ]);
    for (const section of element.querySelectorAll('.split')) {
      expect(
        section
          .querySelector('.split__content')!
          .compareDocumentPosition(section.querySelector('.split__photo')!),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
    expect(
      element
        .querySelector('.included .split__photo')!
        .compareDocumentPosition(element.querySelector('.included__note')!),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('highlights only the key phrases', async () => {
    const element = await create();
    const bold = (selector: string) =>
      Array.from(element.querySelectorAll(`${selector} strong`), text);

    expect(bold('.conditions__header')).toEqual([]);
    expect(bold('.aspects')).toEqual([
      'una llar on pugui créixer i viure amb seguretat',
      'protegir les finestres, els balcons i altres espais exteriors',
      "Tots els membres de la família han d'estar d'acord",
      'durant tota la seva vida',
      'atencions veterinàries necessàries',
    ]);
    expect(bold('.included')).toEqual([
      'contracte responsable',
      'atencions veterinàries necessàries',
      'no tenen sis mesos',
    ]);
    expect(bold('.follow-up')).toEqual(['mantenim el contacte', 'fotografies i notícies']);
    expect(text(element.querySelector('.follow-up p:last-child')!)).toBe(
      'També podràs comptar amb nosaltres si tens qualsevol dubte o necessites orientació sobre algun aspecte.',
    );
  });

  it('uses its own header photo', async () => {
    const element = await create();

    expect(element.querySelector('.conditions__header img')!.getAttribute('src')).toBe(
      'images/adopt/conditions/condicions-capcalera-2172.jpg',
    );
  });

  it('links to the catalog after the cost explanation', async () => {
    const element = await create();
    const button = element.querySelector('.cost .split__content > a.btn')!;

    expect(text(button)).toBe('Consulta els gats en adopció');
    expect(button.getAttribute('href')).toBe('/adopta/gats-adopcio');
    expect(button.classList).toContain('btn--primary');
    expect(button.previousElementSibling!.tagName).toBe('P');
  });

  it('gives every image its alternative text', async () => {
    const element = await create();
    const alts = Array.from(element.querySelectorAll('img'), (image) => image.getAttribute('alt'));

    expect(alts).toEqual([
      '',
      "Dos gatets blancs amb taques ratllades, asseguts sobre una tovallola rosa, miren a la càmera al costat d'un bol de pinso.",
      "Un gat negre d'ulls clars descansa a la vora d'una finestra, mirant a la càmera, amb una paret de maó al fons.",
      "Un gatet blanc i taronja, amb les orelles rosades i els ulls clars, mira cap amunt entre els plecs d'una tela grisa.",
    ]);
  });

  it('sets the meta description', async () => {
    await create();

    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      PAGE_SEO.conditions.description,
    );
  });
});
