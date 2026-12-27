import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CATALOG_PATH } from '../../../../../shared/navigation/routes';
import { EXAMPLE_USER } from '../../../../../testing/example-users.testing';
import { AdoptionForm } from './adoption-form';
import { ADOPTION_FORM_ERRORS, ADOPTION_FORM_TEXT } from './adoption-form.constants';

describe('AdoptionForm', () => {
  let fixture: ComponentFixture<AdoptionForm>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(AdoptionForm);
    fixture.componentRef.setInput('catSlug', 'mia');
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    await settle();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const field = (name: string) =>
    element.querySelector<HTMLInputElement>(`#adoption-${name}`) as HTMLInputElement;

  function type(name: string, value: string) {
    field(name).value = value;
    field(name).dispatchEvent(new Event('input'));
  }

  async function choose(name: string) {
    field(name).click();
    await settle();
  }

  async function fillPersonalData() {
    type('firstName', ` ${EXAMPLE_USER.firstName} `);
    type('lastName', 'Romero');
    type('email', ` ${EXAMPLE_USER.email} `);
    type('phone', ' 612 345 678 ');
    type('postalCode', '17300');
    type('town', ' Blanes ');
    await settle();
  }

  async function fillRequired() {
    await fillPersonalData();
    for (const name of ['hasOtherAnimals-no', 'hasChildren-no', 'hasAllergies-no']) {
      await choose(name);
    }
    await choose('familyAgrees');
    await choose('hasCatExperience-no');
    await choose('hasWindowProtections');
    await choose('privacyAccepted');
  }

  async function submit() {
    element.querySelector('form')!.requestSubmit();
    await settle();
  }

  const createRequest = () => http.expectOne(({ url }) => url.endsWith('/api/adoption-requests'));

  const sentBody = (request: TestRequest) =>
    JSON.parse(request.request.serializeBody() as string) as Record<string, unknown>;

  async function respond(status: number) {
    const request = createRequest();
    if (status === 201) {
      request.flush({ received: true });
    } else {
      request.flush(null, { status, statusText: 'Error' });
    }
    await settle();
    return request;
  }

  const errorText = (name: string) =>
    element.querySelector(`#adoption-${name}-error`)?.textContent?.trim();

  const BASE_BODY = {
    catSlug: 'mia',
    firstName: EXAMPLE_USER.firstName,
    lastName: 'Romero',
    email: EXAMPLE_USER.email,
    phone: '612 345 678',
    postalCode: '17300',
    town: 'Blanes',
    hasOtherAnimals: false,
    hasChildren: false,
    hasAllergies: false,
    familyAgrees: true,
    hasCatExperience: false,
    hasWindowProtections: true,
    privacyAccepted: true,
    website: '',
  };

  it('asks for details only about the animals and children that live at home', async () => {
    expect(field('otherAnimalsDetails')).toBeNull();
    expect(field('childrenDetails')).toBeNull();

    await choose('hasOtherAnimals');

    expect(field('otherAnimalsDetails')).not.toBeNull();
    expect(field('childrenDetails')).toBeNull();

    await choose('hasChildren');
    await choose('hasOtherAnimals-no');

    expect(field('otherAnimalsDetails')).toBeNull();
    expect(field('childrenDetails')).not.toBeNull();
  });

  it('asks about installing protections only without them, and forgets the answer', async () => {
    expect(field('willingToInstallProtections')).toBeNull();

    await choose('hasWindowProtections-no');
    await choose('willingToInstallProtections');
    await choose('hasWindowProtections');

    expect(field('willingToInstallProtections')).toBeNull();

    await choose('hasWindowProtections-no');

    expect(field('willingToInstallProtections').checked).toBe(false);
  });

  it('does not send the request while a shown question is unanswered', async () => {
    await fillRequired();
    await choose('hasOtherAnimals');
    await choose('hasChildren');
    await choose('hasWindowProtections-no');

    await submit();

    for (const name of ['otherAnimalsDetails', 'childrenDetails', 'willingToInstallProtections']) {
      expect(errorText(name)).toBe(ADOPTION_FORM_ERRORS[name]['required']);
    }
  });

  it('sends exactly the trimmed answers, without the questions that do not apply', async () => {
    await fillRequired();

    await submit();

    const request = await respond(201);
    expect(request.request.method).toBe('POST');
    expect(sentBody(request)).toEqual(BASE_BODY);
  });

  it('sends the conditional answers, the message and the honeypot as written', async () => {
    await fillRequired();
    await choose('hasOtherAnimals');
    await choose('hasChildren');
    await choose('hasWindowProtections-no');
    await choose('willingToInstallProtections-wants_advice');
    type('otherAnimalsDetails', ' Un gos ');
    type('childrenDetails', ' 4 i 7 anys ');
    type('message', '  Hola  ');
    const trap = element.querySelector<HTMLInputElement>('input[name="website"]')!;
    trap.value = 'https://spam.example';
    trap.dispatchEvent(new Event('input'));

    await submit();

    expect(sentBody(await respond(201))).toEqual({
      ...BASE_BODY,
      hasOtherAnimals: true,
      otherAnimalsDetails: 'Un gos',
      hasChildren: true,
      childrenDetails: '4 i 7 anys',
      hasWindowProtections: false,
      willingToInstallProtections: 'wants_advice',
      message: 'Hola',
      website: 'https://spam.example',
    });
  });

  it('does not send the details written before answering no', async () => {
    await fillRequired();
    await choose('hasChildren');
    type('childrenDetails', '4 anys');
    await choose('hasChildren-no');

    await submit();

    expect(sentBody(await respond(201))).toEqual(BASE_BODY);
  });

  it('tells that the cat is no longer available and links to the catalog', async () => {
    await fillRequired();
    await submit();

    await respond(404);

    const alert = element.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain(ADOPTION_FORM_TEXT.unavailable);
    expect(alert.querySelector('a')!.getAttribute('href')).toBe(CATALOG_PATH);
  });

  it('keeps what was written after a failure and sends it again on retry', async () => {
    await fillRequired();
    await submit();

    await respond(500);

    const alert = element.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain(ADOPTION_FORM_TEXT.failed);
    expect(field('town').value).toBe(' Blanes ');

    alert.querySelector('button')!.click();
    await settle();

    expect(sentBody(await respond(201))).toEqual(BASE_BODY);
    expect(element.querySelector('[role="alert"]')).toBeNull();
  });

  it('sends the request once when submitted again while sending', async () => {
    await fillRequired();

    await submit();
    await submit();

    const button = element.querySelector('button[type="submit"]')!;
    expect(button.getAttribute('aria-busy')).toBe('true');

    await respond(201);

    expect(button.hasAttribute('aria-busy')).toBe(false);
  });

  it('empties the form on success and hides the confirmation on the next change', async () => {
    await fillRequired();
    await submit();

    await respond(201);

    const success = element.querySelector<HTMLElement>('[role="status"]')!;
    expect(success.textContent).toContain(ADOPTION_FORM_TEXT.successTitle);
    expect(document.activeElement).toBe(success);
    expect(field('firstName').value).toBe('');
    expect(field('privacyAccepted').checked).toBe(false);
    expect(element.querySelector('.form-field__error')).toBeNull();

    type('firstName', 'A');
    await settle();

    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  describe('first invalid field', () => {
    it('focuses the first name of an empty form', async () => {
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      await submit();

      expect(document.activeElement).toBe(field('firstName'));
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
    });

    it.each([
      ['the first unanswered question', [], 'hasOtherAnimals'],
      ['the empty details shown by an answer', ['hasOtherAnimals'], 'otherAnimalsDetails'],
    ])('focuses %s of a partly filled form', async (_case, answers, expected) => {
      await fillPersonalData();
      for (const answer of answers) {
        await choose(answer);
      }

      await submit();

      expect(document.activeElement).toBe(field(expected));
    });
  });
});
