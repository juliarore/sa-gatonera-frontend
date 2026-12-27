import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { sessionExpiredInterceptor } from '../../../core/auth/auth.interceptors';
import { AuthService } from '../../../core/auth/auth.service';
import { ProfileService } from './profile.service';
import { EXAMPLE_USER } from '../../../testing/example-users.testing';

const PROFILE = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'admin' as const,
  lastLoginAt: null,
};

const url = (path: string) => (request: { url: string }) => request.url.endsWith(path);

describe('ProfileService', () => {
  let service: ProfileService;
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([sessionExpiredInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProfileService);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('loads the own profile', () => {
    let result;
    service.get().subscribe((profile) => (result = profile));
    const request = http.expectOne(url('/api/auth/me'));
    expect(request.request.method).toBe('GET');
    request.flush(PROFILE);
    expect(result).toEqual(PROFILE);
  });

  it('sends only the name and refreshes the session name', () => {
    auth.login({ email: PROFILE.email, password: 'x' }).subscribe();
    http.expectOne(url('/api/auth/login')).flush({ ...PROFILE, name: 'Old' });

    service.updateName(EXAMPLE_USER.name).subscribe();
    const request = http.expectOne(url('/api/auth/me/name'));
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ name: EXAMPLE_USER.name });
    request.flush(PROFILE);

    expect(auth.user()?.name).toBe(EXAMPLE_USER.name);
  });

  it('sends both passwords to the password endpoint', () => {
    service
      .changePassword({ currentPassword: 'old-password', newPassword: 'new-password' })
      .subscribe();
    const request = http.expectOne(url('/api/auth/me/password'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      currentPassword: 'old-password',
      newPassword: 'new-password',
    });
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('keeps the session when the current password is wrong (400)', () => {
    auth.login({ email: PROFILE.email, password: 'x' }).subscribe();
    http.expectOne(url('/api/auth/login')).flush(PROFILE);

    service.changePassword({ currentPassword: 'wrong', newPassword: 'new-password' }).subscribe({
      error: () => undefined,
    });
    http
      .expectOne(url('/api/auth/me/password'))
      .flush({ code: 'INVALID_CURRENT_PASSWORD' }, { status: 400, statusText: 'Bad Request' });

    expect(auth.user()).not.toBeNull();
  });

  it('expires the session on a 401 from the profile endpoints', () => {
    const expire = vi.spyOn(auth, 'expireSession').mockImplementation(() => undefined);
    service.updateName(EXAMPLE_USER.firstName).subscribe({ error: () => undefined });
    http
      .expectOne(url('/api/auth/me/name'))
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(expire).toHaveBeenCalled();
  });
});
