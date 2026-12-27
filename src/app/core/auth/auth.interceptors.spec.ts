import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { credentialsInterceptor, sessionExpiredInterceptor } from './auth.interceptors';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

const API = environment.apiUrl;

describe('auth interceptors', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let expire: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([credentialsInterceptor, sessionExpiredInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    expire = vi
      .spyOn(TestBed.inject(AuthService), 'expireSession')
      .mockImplementation(() => undefined);
  });

  afterEach(() => http.verify());

  function fail(url: string, status: number) {
    let received: unknown;
    client.get(url).subscribe({ error: (error: unknown) => (received = error) });
    http.expectOne(url).flush(null, { status, statusText: 'Error' });
    return received;
  }

  it('sends the session cookie to the API', () => {
    client.get(`${API}/admin/cats`).subscribe();

    expect(http.expectOne(`${API}/admin/cats`).request.withCredentials).toBe(true);
  });

  it.each(['https://evil.example/api/cats', `${API}-evil/cats`, '/images/logo.png'])(
    'sends no credentials to %s',
    (url) => {
      client.get(url).subscribe();

      expect(http.expectOne(url).request.withCredentials).toBe(false);
    },
  );

  it('expires the session on a 401 from the API and passes the error on', () => {
    const error = fail(`${API}/admin/cats`, 401);

    expect(expire).toHaveBeenCalledTimes(1);
    expect(error).toMatchObject({ status: 401 });
  });

  it.each([`${API}/auth/login`, `${API}/auth/me`, `${API}/auth/logout`])(
    'does not treat a 401 from %s as an expired session',
    (url) => {
      fail(url, 401);

      expect(expire).not.toHaveBeenCalled();
    },
  );

  it.each([
    [`${API}/admin/users`, 403],
    [`${API}/admin/cats`, 500],
    ['https://evil.example/api/cats', 401],
  ])('keeps the session when %s answers %i', (url, status) => {
    fail(url, status);

    expect(expire).not.toHaveBeenCalled();
  });
});
