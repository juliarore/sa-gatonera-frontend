import { isAuthRequest, safeReturnUrl } from './auth.utils';
import { environment } from '../../../environments/environment';

describe('safeReturnUrl', () => {
  it.each(['/admin', '/admin/cats/2', '/admin/cats?page=2&search=mia', '/admin#top'])(
    'keeps the admin URL %s',
    (url) => {
      expect(safeReturnUrl(url)).toBe(url);
    },
  );

  it.each([
    'https://evil.example/admin',
    '//evil.example/admin',
    '/\\evil.example/admin',
    'javascript:alert(1)',
    'data:text/html,admin',
    'admin/cats',
    ' /admin',
  ])('rejects the external or schemed URL %s', (url) => {
    expect(safeReturnUrl(url)).toBeNull();
  });

  it.each(['/', '/contacte', '/administracio', '/admin.evil.example'])(
    'rejects the URL outside the admin %s',
    (url) => {
      expect(safeReturnUrl(url)).toBeNull();
    },
  );

  it.each(['/admin/login', '/admin/login?expired=true'])('never returns to %s', (url) => {
    expect(safeReturnUrl(url)).toBeNull();
  });

  it.each([null, undefined, 3, ['/admin']])('rejects the non text value %s', (value) => {
    expect(safeReturnUrl(value)).toBeNull();
  });
});

describe('isAuthRequest', () => {
  it('recognizes the session endpoints with or without query', () => {
    expect(isAuthRequest(`${environment.apiUrl}/auth/me`)).toBe(true);
    expect(isAuthRequest(`${environment.apiUrl}/auth/login?x=1`)).toBe(true);
    expect(isAuthRequest(`${environment.apiUrl}/auth/me/password`)).toBe(false);
  });
});
