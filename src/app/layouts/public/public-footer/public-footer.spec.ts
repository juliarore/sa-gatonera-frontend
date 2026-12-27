import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  COLLABORATE_PATH,
  CONTACT_PATH,
  LEGAL_NOTICE_PATH,
  PRIVACY_POLICY_PATH,
} from '../../../shared/navigation/routes';
import { MENU_ITEMS } from '../public-header/public-menu.constants';
import { PublicFooter } from './public-footer';

describe('Contact links without a reason', () => {
  it('leave the footer link without query parameters or fragment', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PublicFooter);
    await fixture.whenStable();
    const hrefs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a[href^="/contacte"]'),
      (link) => link.getAttribute('href'),
    );

    expect(hrefs).toEqual([CONTACT_PATH]);
  });

  it('leave the menu link without fragment', () => {
    const contact = MENU_ITEMS.find((item) => item.kind === 'link' && item.path === CONTACT_PATH);

    expect(contact).toEqual({ kind: 'link', label: 'Contacte', path: CONTACT_PATH });
  });
});

describe('Collaborate links', () => {
  it('send the donation link to the top of the page and keep the section fragments of the others', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PublicFooter);
    await fixture.whenStable();
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a[href^="/colabora"]'),
      (link) => [link.textContent!.trim(), link.getAttribute('href')],
    );

    expect(links).toEqual([
      ['Fes una donació', COLLABORATE_PATH],
      ['Fes-te voluntari/ària', `${COLLABORATE_PATH}#voluntariat`],
      ['Fes-te soci/sòcia', `${COLLABORATE_PATH}#socis`],
    ]);
  });
});

describe('Legal links and social icons', () => {
  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PublicFooter);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('list the legal links in their own column of the main area', async () => {
    const root = await render();
    const titles = Array.from(root.querySelectorAll('.footer__main .footer__title'), (title) =>
      title.textContent!.trim(),
    );
    const links = Array.from(
      root.querySelectorAll(
        `.footer__main a[href="${LEGAL_NOTICE_PATH}"], .footer__main a[href="${PRIVACY_POLICY_PATH}"]`,
      ),
      (link) => [link.textContent!.trim(), link.getAttribute('href')],
    );

    expect(titles).toEqual(['Adopta', 'Col·labora', 'Sa Gatonera', 'Legal']);
    expect(links).toEqual([
      ['Avís legal', LEGAL_NOTICE_PATH],
      ['Política de privacitat', PRIVACY_POLICY_PATH],
    ]);
  });

  it('keep the legal links out of the bottom bar', async () => {
    const root = await render();
    const legal = root.querySelector('.footer__legal')!;

    expect(
      legal.querySelectorAll(`a[href="${LEGAL_NOTICE_PATH}"], a[href="${PRIVACY_POLICY_PATH}"]`),
    ).toHaveLength(0);
  });

  it('place the social icons once, in the bottom bar', async () => {
    const root = await render();
    const labels = Array.from(root.querySelectorAll('.footer__social'), (link) => [
      link.closest('.footer__legal') !== null,
      link.getAttribute('aria-label'),
    ]);

    expect(labels).toEqual([
      [true, "Instagram (s'obre en una pestanya nova)"],
      [true, "X (s'obre en una pestanya nova)"],
    ]);
    expect(root.querySelectorAll('.footer__main .footer__social')).toHaveLength(0);
  });
});
