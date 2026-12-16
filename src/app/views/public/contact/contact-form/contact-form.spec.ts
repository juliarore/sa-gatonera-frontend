import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CONTACT_SUBJECTS } from '../../../../shared/contact/contact-request.models';
import { ContactForm } from './contact-form';

describe('ContactForm', () => {
  async function create(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'contacte', component: ContactForm }]),
        provideLocationMocks(),
        provideHttpClient(),
      ],
    });
    TestBed.inject(Router).setUpLocationChangeListener();
    const harness = await RouterTestingHarness.create(url);
    const location = TestBed.inject(Location);
    const select = () => harness.routeNativeElement!.querySelector('select')!;
    const choose = async (value: string) => {
      select().value = value;
      select().dispatchEvent(new Event('change'));
      await harness.fixture.whenStable();
    };
    const travel = async (move: () => void) => {
      move();
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
    };
    return { harness, location, select, choose, travel };
  }

  it.each(CONTACT_SUBJECTS)('preselects the %s reason from the URL', async (reason) => {
    const { select } = await create(`/contacte?reason=${reason}`);

    expect(select().value).toBe(reason);
  });

  for (const url of ['/contacte', '/contacte?reason=zzz']) {
    it(`keeps the default option and the URL for ${url}`, async () => {
      const { location, select } = await create(url);

      expect(select().value).toBe('');
      expect(location.path()).toBe(url);
    });
  }

  it('labels the section with a focusable heading used as the anchor', async () => {
    const { harness } = await create('/contacte');
    const heading = harness.routeNativeElement!.querySelector('h2#formulari')!;

    expect(heading.getAttribute('tabindex')).toBe('-1');
    expect(heading.closest('section')!.getAttribute('aria-labelledby')).toBe(heading.id);
  });

  it('writes the chosen reason to the URL, keeping other parameters and the fragment', async () => {
    const { location, select, choose } = await create('/contacte?ref=home#formulari');

    await choose('membership');

    expect(location.path(true)).toBe('/contacte?ref=home&reason=membership#formulari');
    expect(select().value).toBe('membership');
  });

  it('removes the parameter when going back to the default option', async () => {
    const { location, select, choose } = await create('/contacte?reason=foster&ref=home');

    await choose('');

    expect(location.path()).toBe('/contacte?ref=home');
    expect(select().value).toBe('');
  });

  it('does not add history entries when the reason changes', async () => {
    const { harness, location, select, choose, travel } = await create('/contacte');
    await harness.navigateByUrl('/contacte?reason=adoption');

    await choose('foster');
    await choose('other');
    await travel(() => location.back());

    expect(location.path()).toBe('/contacte');
    expect(select().value).toBe('');

    await travel(() => location.forward());

    expect(location.path()).toBe('/contacte?reason=other');
    expect(select().value).toBe('other');
  });
});
