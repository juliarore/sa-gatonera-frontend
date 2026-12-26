import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { legalPageSpecs } from '../../../shared/components/legal-page/legal-page.testing';
import { LegalNotice } from './legal-notice';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';

describe('LegalNotice', () => {
  async function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LegalNotice);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  legalPageSpecs(create, { title: 'Avís legal', sections: 6 });

  it('has the six numbered sections and no H3', async () => {
    const el = await create();
    const h2 = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent);
    expect(h2).toHaveLength(6);
    expect(h2[0]).toBe('1. Dades identificatives del titular');
    expect(el.querySelectorAll('h3')).toHaveLength(0);
  });

  it('puts the update date in the introduction with the date in bold', async () => {
    const el = await create();
    const intro = el.querySelector('.legal-text > .legal-text__intro')!;
    expect(intro.nextElementSibling!.tagName).toBe('SECTION');
    expect(intro.children[0].textContent!.trim()).toBe(
      "Les dades d'aquest avís legal s'han actualitzat per darrera vegada el 20 de desembre de 2026.",
    );
    expect(intro.children[0].querySelector('strong')!.textContent).toBe('20 de desembre de 2026');
    expect(el.textContent).not.toContain('Darrera actualització');
  });

  it('links the emails with mailto and the website', async () => {
    const el = await create();
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('mailto:info@sagatonerablanes.cat');
    expect(hrefs).toContain('mailto:adopcions@sagatonerablanes.cat');
    const site = el.querySelector<HTMLAnchorElement>(
      'a[href="https://sagatonerablanes.netlify.app"]',
    )!;
    expect(site.textContent).toBe('sagatonerablanes.netlify.app');
    expect(site.target).toBe('');
    expect(el.textContent).not.toContain('www.sagatonerablanes.cat');
  });

  it('no longer mentions Pexels or Unsplash', async () => {
    const el = await create();
    expect(el.textContent).not.toMatch(/Pexels|Unsplash/);
    expect(el.textContent).toContain('Altres fotografies han estat facilitades');
  });

  it('sets the meta description', async () => {
    await create();
    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      PAGE_SEO.legalNotice.description,
    );
  });
});
