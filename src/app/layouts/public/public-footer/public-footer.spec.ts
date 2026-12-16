import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONTACT_PATH } from '../../../shared/navigation/routes';
import { MENU_ITEMS } from '../public-header/public-menu';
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
