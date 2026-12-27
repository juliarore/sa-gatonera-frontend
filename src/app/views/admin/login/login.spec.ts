import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LOGIN_FORM_ERRORS, LOGIN_SERVER_ERRORS, LOGIN_TEXT } from './login.constants';
import { Login } from './login';
import { EXAMPLE_USER } from '../../../testing/example-users.testing';

@Component({ template: '' })
class Page {}

const USER = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'admin' as const,
};

describe('Login', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let router: Router;
  let element: HTMLElement;

  async function open(query = '') {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/login', component: Login },
          { path: '**', component: Page },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create(`/admin/login${query}`);
    element = harness.routeNativeElement!;
  }

  async function settle() {
    const fixture = harness.fixture as ComponentFixture<unknown>;
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function type(selector: string, value: string) {
    const input = element.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function submit(email: string, password: string) {
    type('input[type="email"]', email);
    type('input[type="password"]', password);
    element.querySelector<HTMLFormElement>('form')!.requestSubmit();
    await settle();
  }

  const loginRequest = () => http.expectOne(({ url }) => url.endsWith('/auth/login'));

  async function succeed() {
    loginRequest().flush(USER);
    await settle();
  }

  const errorTexts = () =>
    Array.from(element.querySelectorAll('.form-field__error'), (item) => item.textContent?.trim());

  afterEach(() => http.verify());

  it('does not send an empty form and focuses the first error', async () => {
    await open();

    await submit('  ', '');

    expect(errorTexts()).toEqual([
      LOGIN_FORM_ERRORS['email']['required'],
      LOGIN_FORM_ERRORS['password']['required'],
    ]);
    expect(document.activeElement).toBe(element.querySelector('input[type="email"]'));
  });

  it('does not send a malformed email', async () => {
    await open();

    await submit('julia@example', 'secret');

    expect(errorTexts()).toEqual([LOGIN_FORM_ERRORS['email']['email']]);
  });

  it('sends the trimmed email and the untouched password, then opens the dashboard', async () => {
    await open();

    await submit(`  ${USER.email} `, ' secret ');
    const request = loginRequest();
    expect(request.request.body).toEqual({ email: USER.email, password: ' secret ' });
    request.flush(USER);
    await settle();

    expect(router.url).toBe('/admin');
  });

  it('goes back to the requested admin page', async () => {
    await open(`?returnUrl=${encodeURIComponent('/admin/cats?page=2')}`);

    await submit(USER.email, 'secret');
    await succeed();

    expect(router.url).toBe('/admin/cats?page=2');
  });

  it.each(['https://evil.example', '//evil.example'])(
    'ignores the external returnUrl %s',
    async (returnUrl) => {
      await open(`?returnUrl=${encodeURIComponent(returnUrl)}`);

      await submit(USER.email, 'secret');
      await succeed();

      expect(router.url).toBe('/admin');
    },
  );

  it.each([
    [401, LOGIN_SERVER_ERRORS.credentials],
    [429, LOGIN_SERVER_ERRORS.tooMany],
    [500, LOGIN_SERVER_ERRORS.failed],
  ])('explains a %i, focuses the alert and allows another attempt', async (status, message) => {
    await open();

    await submit(USER.email, 'wrong');
    loginRequest().flush(null, { status, statusText: 'Error' });
    await settle();

    const alert = element.querySelector<HTMLElement>('[role="alert"]')!;
    expect(alert.textContent?.trim()).toBe(message);
    expect(document.activeElement).toBe(alert);
    expect(router.url).toBe('/admin/login');

    await submit(USER.email, 'secret');
    await succeed();

    expect(router.url).toBe('/admin');
  });

  it('ignores a second submit while the first is being sent', async () => {
    await open();

    await submit(USER.email, 'secret');
    await submit(USER.email, 'secret');

    await succeed();
  });

  it('tells that the session expired when redirected for that reason', async () => {
    await open('?expired=true');

    expect(element.textContent).toContain(LOGIN_TEXT.expired);
  });

  it('keeps the login out of search engines and restores indexing when leaving', async () => {
    await open();
    const robots = () => TestBed.inject(Meta).getTag("name='robots'")?.content;

    expect(robots()).toBe('noindex, nofollow');

    await harness.navigateByUrl('/');

    expect(robots()).toBeUndefined();
  });
});
