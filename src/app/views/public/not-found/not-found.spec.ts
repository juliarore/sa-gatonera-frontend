import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { NotFoundPage } from './not-found';

describe('NotFoundPage', () => {
  async function create(responseInit: ResponseInit | null = null) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: RESPONSE_INIT, useValue: responseInit }],
    });
    const fixture = TestBed.createComponent(NotFoundPage);
    await fixture.whenStable();
    return fixture;
  }

  it('shows the heading, the message and a single button to the home page', async () => {
    const element = (await create()).nativeElement as HTMLElement;

    expect(element.querySelector('h1')!.textContent).toBe('Aquesta pàgina no existeix');
    expect(element.textContent).toContain(
      "La pàgina que busques no està disponible o ha canviat d'adreça.",
    );
    const links = element.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/');
    expect(links[0].textContent).toBe("Tornar a l'inici");
    expect(links[0].classList).toContain('btn--primary');
  });

  it('renders the 404 as a decorative element, not as a heading', async () => {
    const element = (await create()).nativeElement as HTMLElement;
    const code = element.querySelector('.not-found__code')!;

    expect(code.textContent!.trim()).toBe('404');
    expect(code.getAttribute('aria-hidden')).toBe('true');
    expect(element.querySelectorAll('h1, h2, h3')).toHaveLength(1);
  });

  it('sets noindex while shown and removes it on destroy', async () => {
    const fixture = await create();
    const meta = TestBed.inject(Meta);

    expect(meta.getTag("name='robots'")?.content).toBe('noindex');

    fixture.destroy();

    expect(meta.getTag("name='robots'")).toBeNull();
  });

  it('sets the 404 status on the server response', async () => {
    const responseInit: ResponseInit = {};

    await create(responseInit);

    expect(responseInit.status).toBe(404);
  });
});
