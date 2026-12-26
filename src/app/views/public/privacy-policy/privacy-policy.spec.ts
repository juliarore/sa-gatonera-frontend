import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { legalPageSpecs } from '../../../shared/components/legal-page/legal-page.testing';
import { PrivacyPolicy } from './privacy-policy';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';

describe('PrivacyPolicy', () => {
  async function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PrivacyPolicy);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  legalPageSpecs(create, { title: 'Política de privacitat', sections: 10 });

  it('has the ten numbered sections with H3 only inside section 2', async () => {
    const el = await create();
    const h2 = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent);
    expect(h2).toHaveLength(10);
    expect(h2[9]).toBe('10. Modificacions de la política de privacitat');
    expect(el.querySelectorAll('h3')).toHaveLength(5);
  });

  it('puts the update date in the introduction with the date in bold', async () => {
    const el = await create();
    const intro = el.querySelector('.legal-text > .legal-text__intro')!;
    expect(intro.nextElementSibling!.tagName).toBe('SECTION');
    expect(intro.querySelector('p:has(strong)')!.textContent!.trim()).toBe(
      "Aquesta política s'ha actualitzat per darrera vegada el 20 de desembre de 2026.",
    );
    expect(intro.querySelector('p strong')!.textContent).toBe('20 de desembre de 2026');
    expect(el.textContent).not.toContain('Darrera actualització');
  });

  it('links the contact email and the AEPD website', async () => {
    const el = await create();
    const mail = el.querySelectorAll<HTMLAnchorElement>(
      'a[href="mailto:info@sagatonerablanes.cat"]',
    );
    expect(mail.length).toBeGreaterThanOrEqual(2);
    const aepd = el.querySelector<HTMLAnchorElement>('a[href="https://www.aepd.es"]')!;
    expect(aepd.textContent).toBe('www.aepd.es');
    expect(aepd.target).toBe('_blank');
    expect(aepd.rel).toBe('noopener');
  });

  it('marks technical terms as code', async () => {
    const el = await create();
    const code = Array.from(el.querySelectorAll('code')).map((c) => c.textContent);
    expect(code).toEqual(
      expect.arrayContaining([
        'sessionStorage',
        'access_token',
        'HttpOnly',
        'youtube-nocookie.com',
      ]),
    );
  });

  it('sets the meta description', async () => {
    await create();
    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      PAGE_SEO.privacyPolicy.description,
    );
  });
});
