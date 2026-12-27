import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router } from '@angular/router';
import { routes } from '../../../app.routes';
import { AuthService } from '../../../core/auth/auth.service';

const NOT_FOUND_TITLE = 'Pàgina no trobada | Sa Gatonera Blanes';

function leaf(snapshot: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return snapshot.firstChild ? leaf(snapshot.firstChild) : snapshot;
}

describe('not found route', () => {
  async function titleAt(url: string) {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return leaf(router.routerState.snapshot.root).routeConfig?.title;
  }

  it.each(['/lo-que-sea', '/adopta/no-existe', '/colabora/x', '/adopta/gats-adopcio/a/b'])(
    'shows the not found page at %s',
    async (url) => {
      expect(await titleAt(url)).toBe(NOT_FOUND_TITLE);
    },
  );

  it.each(['/', '/colabora', '/adopta/gats-adopcio/mini'])(
    'does not catch the existing route %s',
    async (url) => {
      expect(await titleAt(url)).not.toBe(NOT_FOUND_TITLE);
    },
  );

  const adminProviders = [
    provideRouter(routes),
    { provide: AuthService, useValue: { user: () => ({ id: '1', role: 'admin' }) } },
  ];

  async function adminTitleAt(url: string) {
    TestBed.configureTestingModule({ providers: adminProviders });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return leaf(router.routerState.snapshot.root).routeConfig?.title;
  }

  it.each(['/admin/no-existe', '/admin/cats/2/x', '/admin/news/x'])(
    'shows the not found page at %s',
    async (url) => {
      expect(await adminTitleAt(url)).toBe(NOT_FOUND_TITLE);
    },
  );

  it.each([
    '/admin',
    '/admin/profile',
    '/admin/profile/edit',
    '/admin/cats',
    '/admin/cats/create',
    '/admin/cats/2',
    '/admin/adoption-requests',
    '/admin/adoption-requests/2',
    '/admin/contact-requests',
    '/admin/contact-requests/2',
    '/admin/users',
    '/admin/users/new',
    '/admin/users/2',
    '/admin/users/2/edit',
    '/admin/news',
  ])('does not catch the existing route %s', async (url) => {
    expect(await adminTitleAt(url)).not.toBe(NOT_FOUND_TITLE);
  });
});
