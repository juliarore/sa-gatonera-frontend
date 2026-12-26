import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AboutPage } from './about';

function text(node: Element): string {
  return node.textContent!.replace(/\s+/g, ' ').trim();
}
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';

describe('AboutPage', () => {
  async function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('has the expected heading outline', async () => {
    const { element } = await create();
    const headings = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (heading) => `${heading.tagName} ${text(heading)}`,
    );

    expect(headings).toEqual([
      'H1 Sobre nosaltres',
      'H2 Sa Gatonera, associació de protecció felina',
      'H3 Coneix Sa Gatonera',
      'H2 La nostra tasca de protecció felina',
      'H3 Gestió de les colònies felines',
      'H3 Atenció i protecció dels animals',
      'H3 Adopcions responsables',
      "H2 Una xarxa de cases d'acollida",
      'H3 Informació sobre les visites',
    ]);
  });

  it('links the buttons and the visits notice to the existing routes', async () => {
    const { element } = await create();
    const links = Array.from(element.querySelectorAll('a.btn, .about-foster a'), (link) => [
      text(link),
      link.getAttribute('href'),
    ]);

    expect(links).toEqual([
      ['Fes-te voluntari/ària', '/colabora#voluntariat'],
      ["Ofereix casa d'acollida", '/contacte?reason=foster#formulari'],
      ['Adopta', '/adopta/gats-adopcio'],
      ["posa't en contacte amb nosaltres", '/contacte'],
    ]);
  });

  it('shows three figures with a fixed accessible value next to the video', async () => {
    const { element } = await create();
    const figures = Array.from(element.querySelectorAll('dl > div'), (figure) => [
      figure.querySelector('dt')!.textContent,
      figure.querySelector('dd .visually-hidden')!.textContent,
    ]);

    expect(figures).toEqual([
      ['Any de fundació', '2016'],
      ['Colònies controlades', '87'],
      ['Gats a Blanes', '~1.000'],
    ]);
    expect(
      element.querySelector('dl')!.closest('section')!.querySelector('app-documentary-video'),
    ).not.toBeNull();
  });

  it('gives every image its alternative text', async () => {
    const { element } = await create();
    const images = Array.from(element.querySelectorAll('img'), (image) => [
      image.getAttribute('src'),
      image.getAttribute('alt'),
    ]);

    expect(images).toEqual([
      ['images/about/hero/sobre-nosaltres-capcalera-gats-2172.jpg', ''],
      ['images/about/video/sobre-nosaltres-video-portada-2000.jpg', ''],
      [
        'images/about/care/sobre-nosaltres-gestio-colonies-1920.jpg',
        "Una voluntària prepara el menjar per a un grup de gats d'una colònia.",
      ],
      [
        'images/about/care/sobre-nosaltres-atencio-animals-1920.jpg',
        "Un gat menja d'un plat entre plantes.",
      ],
      [
        'images/about/care/sobre-nosaltres-adopcions-responsables-921.jpg',
        "Dos gats joves d'ulls blaus, un de blanc i un de gris clar ratllat, descansen de costat.",
      ],
    ]);
  });

  it('sets the meta description', async () => {
    await create();

    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      PAGE_SEO.about.description,
    );
  });

  it('introduces the video only to assistive technology', async () => {
    const { element } = await create();
    const block = element.querySelector('[role="group"]')!;

    const heading = block.querySelector('h3')!;

    expect(block.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.classList).toContain('visually-hidden');
  });

  it('loads the video only after pressing play', async () => {
    const { fixture, element } = await create();
    expect(element.querySelector('iframe')).toBeNull();

    element.querySelector<HTMLButtonElement>('app-documentary-video button')!.click();
    await fixture.whenStable();
    const iframe = element.querySelector('iframe')!;

    expect(iframe.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/Dm8sfApsP9U?autoplay=1',
    );
    expect(iframe.title).toBe('Sa Gatonera: "Entre sombras y ronroneos"');
  });
});
