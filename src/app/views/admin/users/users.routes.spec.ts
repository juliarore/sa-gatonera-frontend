import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../../app.routes';
import { UserRole } from '../../../core/auth/auth.models';
import { AuthService } from '../../../core/auth/auth.service';

const URLS = ['/admin/users', '/admin/users/new', '/admin/users/2', '/admin/users/2/edit'];

describe('users routes', () => {
  async function visit(role: UserRole, url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: { user: () => ({ id: 'me', role }) } },
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  }

  it.each(URLS)('lets the admin open %s', async (url) => {
    expect(await visit('admin', url)).toBe(url);
  });

  it.each(
    (['cat_manager', 'request_manager', 'content_manager'] as const).flatMap((role) =>
      URLS.map((url) => [role, url] as const),
    ),
  )('redirects %s away from %s', async (role, url) => {
    expect(await visit(role, url)).toBe('/admin');
  });

  it.each([
    ['/admin/users/me', '/admin/profile'],
    ['/admin/users/ME', '/admin/profile'],
    ['/admin/users/me/edit', '/admin/profile/edit'],
    ['/admin/users/Me/edit', '/admin/profile/edit'],
  ])('redirects the own account from %s to %s', async (url, expected) => {
    expect(await visit('admin', url)).toBe(expected);
  });
});
