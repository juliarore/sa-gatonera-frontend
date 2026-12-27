import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CONTACT_SUBJECTS } from '../../../../shared/contact/contact-request.models';
import { EXAMPLE_USER } from '../../../../testing/example-users.testing';
import { CONTACT_FORM_ERRORS, CONTACT_FORM_TEXT } from '../contact.constants';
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

describe('ContactForm submission', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'contacte', component: ContactForm }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/contacte?reason=foster');
    element = harness.routeNativeElement!;
    await settle();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  async function settle() {
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  const field = (name: string) => element.querySelector<HTMLInputElement>(`#contact-${name}`)!;

  function type(name: string, value: string) {
    field(name).value = value;
    field(name).dispatchEvent(new Event('input'));
  }

  async function fill() {
    type('firstName', ` ${EXAMPLE_USER.firstName} `);
    type('email', ` ${EXAMPLE_USER.email} `);
    type('message', '  Hola  ');
    field('privacyAccepted').click();
    await settle();
  }

  async function submit() {
    element.querySelector('form')!.requestSubmit();
    await settle();
  }

  const createRequest = () => http.expectOne(({ url }) => url.endsWith('/api/contact-requests'));

  const sentBody = (request: TestRequest) =>
    JSON.parse(request.request.serializeBody() as string) as Record<string, unknown>;

  async function respond(status: number, body: object = { received: true }) {
    const request = createRequest();
    request.flush(body, { status, statusText: 'Status' });
    await settle();
    return request;
  }

  const errorText = (name: string) =>
    element.querySelector(`#contact-${name}-error`)?.textContent?.trim();

  const BODY = {
    firstName: EXAMPLE_USER.firstName,
    email: EXAMPLE_USER.email,
    subject: 'foster',
    message: 'Hola',
    privacyAccepted: true,
    website: '',
  };

  it('does not send an incomplete form and requires everything but the last name', async () => {
    await submit();

    for (const name of ['firstName', 'email', 'message', 'privacyAccepted']) {
      expect(errorText(name)).toBe(CONTACT_FORM_ERRORS[name]['required']);
    }
    expect(errorText('lastName')).toBeUndefined();
  });

  it('sends exactly the trimmed values, without an empty last name', async () => {
    await fill();

    await submit();
    await submit();

    const request = await respond(201);
    expect(request.request.method).toBe('POST');
    expect(sentBody(request)).toEqual(BODY);
  });

  it('sends the honeypot as written so that the API can discard it', async () => {
    await fill();
    const trap = element.querySelector<HTMLInputElement>('input[name="website"]')!;
    trap.value = 'https://spam.example';
    trap.dispatchEvent(new Event('input'));

    await submit();

    expect(sentBody(await respond(201))).toEqual({ ...BODY, website: 'https://spam.example' });
  });

  it('confirms the success and empties the form, keeping the reason of the URL', async () => {
    await fill();
    await submit();

    await respond(201);

    const success = element.querySelector<HTMLElement>('[role="status"]')!;
    expect(success.textContent).toContain(CONTACT_FORM_TEXT.successTitle);
    expect(document.activeElement).toBe(success);
    expect(field('message').value).toBe('');
    expect(field('subject').value).toBe('foster');
  });

  it.each([
    [429, CONTACT_FORM_TEXT.tooMany],
    [500, CONTACT_FORM_TEXT.failed],
  ])('explains a %i, focusing the alert and keeping the text', async (status, message) => {
    await fill();
    await submit();

    await respond(status, {});

    const alert = element.querySelector<HTMLElement>('[role="alert"]')!;
    expect(alert.textContent).toContain(message);
    expect(document.activeElement).toBe(alert);
    expect(field('message').value).toBe('  Hola  ');
  });

  it('marks the fields rejected by the API, never the honeypot', async () => {
    await fill();
    await submit();

    await respond(400, { message: ['email must be an email', 'website must be a string'] });

    expect(element.querySelector('[role="alert"]')!.textContent).toContain(
      CONTACT_FORM_TEXT.invalid,
    );
    expect(errorText('email')).toBe(CONTACT_FORM_ERRORS['email']['server']);
    expect(element.querySelectorAll('.form-field__error')).toHaveLength(1);
  });

  describe('first invalid field', () => {
    it('focuses the first name of an empty form', async () => {
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      await submit();

      expect(document.activeElement).toBe(field('firstName'));
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
    });

    it('focuses the first missing field of a partly filled form', async () => {
      type('firstName', EXAMPLE_USER.firstName);
      type('message', 'Hola');

      await submit();

      expect(document.activeElement).toBe(field('email'));
    });
  });
});
