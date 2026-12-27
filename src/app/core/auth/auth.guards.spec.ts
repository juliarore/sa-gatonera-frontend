import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { AuthService } from './auth.service';
import { EXAMPLE_USER } from '../../testing/example-users.testing';

const USER = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'admin' as const,
};

const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

describe('session and guest guards', () => {
  let router: Router;
  let http: HttpTestingController;

  function setUp(platform = 'browser') {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    router = TestBed.inject(Router);
    http = TestBed.inject(HttpTestingController);
  }

  async function visit(url: string, session: typeof USER | null) {
    const navigation = router.navigateByUrl(url);
    const request = await vi.waitFor(() => http.expectOne(({ url }) => url.endsWith('/auth/me')));
    if (session) {
      request.flush(session);
    } else {
      request.flush(null, UNAUTHORIZED);
    }
    await navigation;
    return router.parseUrl(router.url);
  }

  const path = (url: { toString(): string }) => url.toString().split('?')[0];

  afterEach(() => http.verify());

  it.each(['/admin', '/admin/cats/2', '/admin/adoption-requests?status=pending'])(
    'sends a visitor from %s to the login, remembering the requested URL',
    async (url) => {
      setUp();

      const current = await visit(url, null);

      expect(path(current)).toBe('/admin/login');
      expect(current.queryParams['returnUrl']).toBe(url);
    },
  );

  it('lets a restored session open the requested admin page', async () => {
    setUp();

    const current = await visit('/admin/cats/2', USER);

    expect(current.toString()).toBe('/admin/cats/2');
  });

  it('does not ask the API again after a login', async () => {
    setUp();
    TestBed.inject(AuthService).login({ email: USER.email, password: 'x' }).subscribe();
    http.expectOne(({ url }) => url.endsWith('/auth/login')).flush(USER);

    await router.navigateByUrl('/admin/cats');

    expect(router.url).toBe('/admin/cats');
  });

  it('protects the next child page once the session expires', async () => {
    setUp();
    await visit('/admin/cats', USER);
    const auth = TestBed.inject(AuthService);
    auth.expireSession();
    await vi.waitFor(() => expect(router.url).toContain('/admin/login'));

    await router.navigateByUrl('/admin/profile');

    const current = router.parseUrl(router.url);
    expect(path(current)).toBe('/admin/login');
    expect(current.queryParams['returnUrl']).toBe('/admin/profile');
  });

  it('shows the login to a visitor', async () => {
    setUp();

    const current = await visit('/admin/login', null);

    expect(current.toString()).toBe('/admin/login');
  });

  it('sends a signed in user from the login to the dashboard', async () => {
    setUp();

    const current = await visit('/admin/login?returnUrl=%2Fadmin%2Fcats', USER);

    expect(current.toString()).toBe('/admin');
  });

  it.each(['/admin', '/admin/login'])(
    'leaves %s to the browser during server rendering',
    async (url) => {
      setUp('server');

      await router.navigateByUrl(url);

      expect(router.url).toBe(url);
    },
  );
});
