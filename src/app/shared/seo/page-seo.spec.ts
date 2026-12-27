import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { setPageSeo } from './page-seo';
import { DEFAULT_OG_IMAGE, PAGE_SEO, PageSeo } from './page-seo.constants';
import { SITE_URL } from '../site/site-links.constants';

let seo: PageSeo;

@Component({ template: '' })
class Page {
  constructor() {
    setPageSeo(seo);
  }
}

@Component({ template: '' })
class Other {}

describe('setPageSeo', () => {
  let meta: Meta;
  let harness: RouterTestingHarness;

  const content = (selector: string) => meta.getTag(selector)?.content;
  const canonical = () => document.head.querySelector<HTMLLinkElement>("link[rel='canonical']");

  async function open(value: PageSeo) {
    seo = value;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'page', title: 'Pàgina | Sa Gatonera Blanes', component: Page },
          { path: 'other', component: Other },
        ]),
      ],
    });
    meta = TestBed.inject(Meta);
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/page');
  }

  afterEach(() => canonical()?.remove());

  it('sets the description, canonical and social tags', async () => {
    await open({ description: 'Una descripció' });

    expect(content("name='description'")).toBe('Una descripció');
    expect(canonical()?.href).toBe('https://sagatonerablanes.netlify.app/page');
    expect(content("property='og:title'")).toBe('Pàgina | Sa Gatonera Blanes');
    expect(content("property='og:description'")).toBe('Una descripció');
    expect(content("property='og:url'")).toBe('https://sagatonerablanes.netlify.app/page');
    expect(content("property='og:type'")).toBe('website');
    expect(content("property='og:site_name'")).toBe('Sa Gatonera Blanes');
    expect(content("property='og:locale'")).toBe('ca_ES');
    expect(content("name='twitter:card'")).toBe('summary_large_image');
  });

  it('falls back to the default image and omits robots', async () => {
    await open({ description: 'x' });

    expect(content("property='og:image'")).toBe(`${SITE_URL}${DEFAULT_OG_IMAGE}`);
    expect(meta.getTag("name='robots'")).toBeNull();
  });

  it('gives the home page the default image', async () => {
    await open(PAGE_SEO.home);

    expect(content("property='og:image'")).toBe(`${SITE_URL}${DEFAULT_OG_IMAGE}`);
  });

  it('turns a relative image into an absolute URL', async () => {
    await open(PAGE_SEO.about);

    expect(content("property='og:image'")).toBe(`${SITE_URL}/images/og/og-sobre-nosaltres.jpg`);
  });

  it('keeps an absolute image as it is', async () => {
    await open({ description: 'x', image: 'https://example.com/a.jpg' });

    expect(content("property='og:image'")).toBe('https://example.com/a.jpg');
  });

  it('adds no default image to noindex pages', async () => {
    await open({ description: 'x', noindex: true });

    expect(meta.getTag("property='og:image'")).toBeNull();
  });

  it('sets robots noindex only when requested', async () => {
    await open({ description: 'x', noindex: true });

    expect(content("name='robots'")).toBe('noindex');
    expect(canonical()).toBeNull();
    expect(content("property='og:url'")).toBe('https://sagatonerablanes.netlify.app/page');
  });

  it('omits description tags when the entry has none', async () => {
    await open(PAGE_SEO.notFound);

    expect(meta.getTag("name='description'")).toBeNull();
    expect(meta.getTag("property='og:description'")).toBeNull();
    expect(content("name='robots'")).toBe('noindex');
  });

  it('reuses the questionnaire description for the results', () => {
    expect(PAGE_SEO.results.description).toBe(PAGE_SEO.findCompanion.description);
    expect(PAGE_SEO.results.noindex).toBe(true);
  });

  it('removes everything when the page is destroyed', async () => {
    await open({ description: 'x', noindex: true, image: 'https://e.com/a.jpg' });
    await harness.navigateByUrl('/other');

    expect(meta.getTag("name='description'")).toBeNull();
    expect(meta.getTag("name='robots'")).toBeNull();
    expect(meta.getTag("property='og:title'")).toBeNull();
    expect(meta.getTag("property='og:image'")).toBeNull();
    expect(meta.getTag("name='twitter:card'")).toBeNull();
    expect(canonical()).toBeNull();
  });
});
