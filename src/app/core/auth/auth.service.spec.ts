import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthUser } from './auth.models';
import { AuthService } from './auth.service';
import { EXAMPLE_USER } from '../../testing/example-users.testing';

const USER: AuthUser = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'admin',
};

const url = (path: string) => (request: { url: string }) => request.url.endsWith(path);

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => http.verify());

  function signIn() {
    auth.login({ email: USER.email, password: 'x' }).subscribe();
    http.expectOne(url('/auth/login')).flush(USER);
  }

  it('restores the session with a single request, also for later callers', () => {
    const results: (AuthUser | null)[] = [];
    auth.restore().subscribe((user) => results.push(user));
    auth.restore().subscribe((user) => results.push(user));
    http.expectOne(url('/auth/me')).flush(USER);
    auth.restore().subscribe((user) => results.push(user));

    expect(results).toEqual([USER, USER, USER]);
  });

  it('treats a failed restore as no session and does not retry it', () => {
    const results: (AuthUser | null)[] = [];
    auth.restore().subscribe((user) => results.push(user));
    http.expectOne(url('/auth/me')).flush(null, { status: 401, statusText: 'Unauthorized' });
    auth.restore().subscribe((user) => results.push(user));

    expect(results).toEqual([null, null]);
  });

  it('clears the user on logout even when the API fails', () => {
    signIn();

    auth.logout().subscribe();
    http.expectOne(url('/auth/logout')).flush(null, { status: 500, statusText: 'Error' });

    expect(auth.user()).toBeNull();
  });

  it('clears an expired session and redirects once, keeping the current admin URL', async () => {
    signIn();
    vi.spyOn(router, 'url', 'get').mockReturnValue('/admin/cats?page=2');
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    auth.expireSession();
    auth.expireSession();

    expect(auth.user()).toBeNull();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParams: { returnUrl: '/admin/cats?page=2', expired: true },
    });

    await Promise.resolve();
    await Promise.resolve();
    auth.expireSession();

    expect(navigate).toHaveBeenCalledTimes(2);
  });
});
