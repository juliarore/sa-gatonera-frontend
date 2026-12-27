import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { AdminUsersService } from './admin-users.service';
import { EDITED_EXAMPLE_NAME, EXAMPLE_USER } from '../../../testing/example-users.testing';

describe('AdminUsersService', () => {
  const url = `${environment.apiUrl}/admin/users`;
  let service: AdminUsersService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AdminUsersService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it.each([
    ['list', () => service.list(), 'GET', url, null],
    ['getById', () => service.getById('2'), 'GET', `${url}/2`, null],
    [
      'create',
      () =>
        service.create({
          name: EXAMPLE_USER.name,
          email: EXAMPLE_USER.email,
          role: 'admin',
          password: '1234567890',
        }),
      'POST',
      url,
      { name: EXAMPLE_USER.name, email: EXAMPLE_USER.email, role: 'admin', password: '1234567890' },
    ],
    [
      'update',
      () => service.update('2', { name: EDITED_EXAMPLE_NAME }),
      'PATCH',
      `${url}/2`,
      { name: EDITED_EXAMPLE_NAME },
    ],
    [
      'setStatus',
      () => service.setStatus('2', false),
      'PATCH',
      `${url}/2/status`,
      { isActive: false },
    ],
    [
      'resetPassword',
      () => service.resetPassword('2', '1234567890'),
      'PUT',
      `${url}/2/password`,
      { password: '1234567890' },
    ],
    ['delete', () => service.delete('2'), 'DELETE', `${url}/2`, null],
  ] as const)('%s calls the API', (_name, call, method, expectedUrl, body) => {
    (call() as { subscribe: () => void }).subscribe();
    const request = http.expectOne(expectedUrl);
    expect(request.request.method).toBe(method);
    expect(request.request.body).toEqual(body);
    request.flush({ id: '2' });
  });
});
