import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AdminUsersService } from '../users/admin-users.service';
import { AdminUser } from '../users/admin-user.models';
import { of } from 'rxjs';
import { httpError, OTHER, usersServiceStub } from '../users/users.testing';
import { GENERATED_PASSWORD_LENGTH } from '../users/generate-password.utils';
import { UserForm } from './user-form';
import {
  FREE_EXAMPLE_EMAIL,
  NEW_EXAMPLE_USER,
  RENAMED_EXAMPLE_NAME,
  SECOND_EXAMPLE_USER,
  TAKEN_EXAMPLE_EMAIL,
} from '../../../testing/example-users.testing';

describe('UserForm', () => {
  async function render(
    url: string,
    user: AdminUser = OTHER,
    prepare: (service: ReturnType<typeof usersServiceStub>) => void = () => {},
  ) {
    const service = usersServiceStub(user);
    prepare(service);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/users/new', component: UserForm, data: { mode: 'create' } },
          { path: 'admin/users/:id/edit', component: UserForm, data: { mode: 'edit' } },
          { path: '**', children: [] },
        ]),
        { provide: AdminUsersService, useValue: service },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;
    document.body.append(harness.fixture.nativeElement);
    const field = (name: string) =>
      root.querySelector<HTMLInputElement | HTMLSelectElement>(`#user-${name}`)!;
    const set = (name: string, value: string) => {
      field(name).value = value;
      field(name).dispatchEvent(new Event(name === 'role' ? 'change' : 'input'));
    };
    const submit = async () => {
      root.querySelector('form')!.dispatchEvent(new Event('submit'));
      await harness.fixture.whenStable();
    };
    const errorOf = (name: string) => root.querySelector(`#user-${name}-error`)!;
    const fillNew = () => {
      set('name', ` ${NEW_EXAMPLE_USER.name} `);
      set('email', NEW_EXAMPLE_USER.typedEmail);
      set('role', 'request_manager');
      set('password', '1234567890');
    };
    const nameOf = (button: HTMLButtonElement) =>
      button.getAttribute('aria-label') ?? button.textContent!.trim();
    const settle = () => harness.fixture.whenStable();
    const click = async (label: string) => {
      Array.from(root.querySelectorAll('button'))
        .find((button) => nameOf(button) === label)!
        .click();
      await settle();
    };
    const cards = () => Array.from(root.querySelectorAll('.card__title'), (t) => t.textContent);
    const buttons = () => Array.from(root.querySelectorAll('button'), nameOf);
    return {
      service,
      navigate,
      root,
      field,
      set,
      submit,
      errorOf,
      fillNew,
      click,
      cards,
      buttons,
    };
  }

  afterEach(() => document.body.replaceChildren());

  it('offers the four roles and focuses the first error', async () => {
    const { service, field, submit, errorOf } = await render('/admin/users/new');
    expect(field('role').querySelectorAll('option:not([disabled])')).toHaveLength(4);
    await submit();
    expect(service.create).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field('name'));
    expect(errorOf('name').getAttribute('role')).toBeNull();
    expect(field('name').getAttribute('aria-describedby')).toBe('user-name-error');
    expect(errorOf('role').textContent).toContain('Tria un rol.');
  });

  it.each(['123456789', 'a'.repeat(129)])('validates the password %#', async (password) => {
    const { service, set, submit, errorOf, fillNew } = await render('/admin/users/new');
    fillNew();
    set('password', password);
    await submit();
    expect(errorOf('password').textContent).toContain('entre 10 i 128');
    expect(service.create).not.toHaveBeenCalled();
  });

  it('requires a password on creation', async () => {
    const { service, set, submit, errorOf, fillNew } = await render('/admin/users/new');
    fillNew();
    set('password', '');
    await submit();
    expect(errorOf('password').textContent).toContain('Introdueix la contrasenya.');
    expect(service.create).not.toHaveBeenCalled();
  });

  it('creates the user and opens its page', async () => {
    const { service, navigate, submit, fillNew } = await render('/admin/users/new');
    fillNew();
    await submit();
    expect(service.create).toHaveBeenCalledWith({
      name: NEW_EXAMPLE_USER.name,
      email: NEW_EXAMPLE_USER.email,
      role: 'request_manager',
      password: '1234567890',
    });
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '9'], { state: { created: true } });
  });

  it('shows a duplicated email on creation and creates the user once it is changed', async () => {
    const { service, navigate, field, set, submit, errorOf, fillNew } = await render(
      '/admin/users/new',
      OTHER,
      (stub) => stub.create.mockImplementationOnce(() => httpError(409, 'EMAIL_TAKEN')),
    );
    fillNew();
    await submit();
    expect(errorOf('email').textContent).toContain('Ja hi ha un usuari amb aquest correu.');
    expect(document.activeElement).toBe(field('email'));
    set('email', FREE_EXAMPLE_EMAIL);
    await submit();
    expect(errorOf('email')).toBeNull();
    expect(service.create).toHaveBeenLastCalledWith(
      expect.objectContaining({ email: FREE_EXAMPLE_EMAIL }),
    );
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '9'], { state: { created: true } });
  });

  it('shows a duplicated email on edit and saves once it is changed', async () => {
    const { service, navigate, field, set, submit, errorOf } = await render(
      '/admin/users/2/edit',
      OTHER,
      (stub) => stub.update.mockImplementationOnce(() => httpError(409, 'EMAIL_TAKEN')),
    );
    set('email', TAKEN_EXAMPLE_EMAIL);
    await submit();
    expect(errorOf('email').textContent).toContain('Ja hi ha un usuari amb aquest correu.');
    expect(document.activeElement).toBe(field('email'));
    set('email', FREE_EXAMPLE_EMAIL);
    await submit();
    expect(errorOf('email')).toBeNull();
    expect(service.update).toHaveBeenLastCalledWith('2', { email: FREE_EXAMPLE_EMAIL });
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '2'], { state: { saved: true } });
  });

  it('refocuses the invalid field on submit so its description is read again', async () => {
    const { field, submit } = await render('/admin/users/new');
    field('name').focus();
    const focused = vi.fn();
    field('name').addEventListener('focus', focused);
    await submit();
    expect(focused).toHaveBeenCalled();
  });

  it.each([
    [409, 'LAST_ACTIVE_ADMIN', 'Ha de quedar com a mínim un administrador actiu.'],
    [400, 'CANNOT_CHANGE_OWN_ROLE', 'No pots canviar el teu propi rol.'],
    [400, undefined, 'alguna dada no és vàlida'],
    [500, undefined, "No s'han pogut desar els canvis."],
  ])('shows a general alert for %s %s', async (status, code, message) => {
    const { root, set, submit } = await render('/admin/users/2/edit', OTHER, (service) =>
      service.update.mockImplementation(() => httpError(status, code)),
    );
    set('role', 'admin');
    await submit();
    const alert = root.querySelector<HTMLElement>('.form-alert')!;
    expect(alert.textContent).toContain(message);
    expect(document.activeElement).toBe(alert);
  });

  it('sends only the changed fields', async () => {
    const { service, navigate, set, submit } = await render('/admin/users/2/edit');
    set('name', RENAMED_EXAMPLE_NAME);
    await submit();
    expect(service.update).toHaveBeenCalledWith('2', { name: RENAMED_EXAMPLE_NAME });
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '2'], { state: { saved: true } });
  });

  it('goes back without saving when nothing changed', async () => {
    const { service, navigate, submit } = await render('/admin/users/2/edit');
    await submit();
    expect(service.update).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '2']);
  });

  it('returns to the list when saving a user that no longer exists', async () => {
    const { navigate, set, submit } = await render('/admin/users/2/edit', OTHER, (service) =>
      service.update.mockImplementation(() => httpError(404)),
    );
    set('name', 'Altra');
    await submit();
    expect(navigate).toHaveBeenCalledWith(['/admin/users'], {
      state: { gone: true },
      replaceUrl: true,
    });
  });

  it('shows only name, email, role and password, without status or last login', async () => {
    const { root, cards, buttons } = await render('/admin/users/2/edit');
    expect(root.querySelector('h1')!.textContent).toBe(`Editar ${SECOND_EXAMPLE_USER.name}`);
    expect(cards()).toEqual(['Dades', 'Contrasenya']);
    const labels = root.querySelectorAll('.form-row__label');
    expect(Array.from(labels, (label) => label.textContent!.trim())).toEqual([
      'Nom',
      'Correu electrònic',
      'Rol',
      'Contrasenya nova',
    ]);
    expect(root.querySelector('.pill, dialog')).toBeNull();
    expect(buttons()).toEqual(['Generar una contrasenya', 'Desar els canvis', 'Cancel·lar']);
  });

  it.each([
    ['/admin/users/new', 'Contrasenya'],
    ['/admin/users/2/edit', 'Contrasenya nova'],
  ])('has one visible password field with its help on %s', async (url, label) => {
    const { root, field } = await render(url);
    const inputs = root.querySelectorAll('[aria-labelledby="password-title"] input');
    expect(inputs).toHaveLength(1);
    expect(field('password').getAttribute('type')).toBe('text');
    expect(root.querySelector('label[for="user-password"]')!.textContent).toBe(label);
    const describedBy = field('password').getAttribute('aria-describedby');
    expect(root.querySelector(`#${describedBy}`)!.textContent!.trim()).toBe(
      'Copia-la abans de desar: no es tornarà a mostrar.',
    );
    expect(root.querySelectorAll('.form-row__help')).toHaveLength(1);
    const key = root.querySelector('button[aria-label="Generar una contrasenya"]')!;
    expect(key.getAttribute('title')).toBe('Generar una contrasenya');
    expect(key.textContent!.trim()).toBe('');
    expect(Array.from(key.classList)).toEqual(['btn-icon']);
    expect(key.parentElement).toBe(field('password').parentElement);
    expect(key.querySelector('.fa-key')).not.toBeNull();
  });

  it('keeps the help text and the error describing the password', async () => {
    const { service, field, set, submit } = await render('/admin/users/2/edit');
    set('name', 'Altra');
    set('password', '123456789');
    await submit();
    expect(field('password').getAttribute('aria-describedby')).toBe(
      'user-password-help user-password-error',
    );
    expect(service.update).not.toHaveBeenCalled();
    expect(service.resetPassword).not.toHaveBeenCalled();
  });

  it('saves the data first and then the password', async () => {
    const calls: string[] = [];
    const { service, navigate, set, submit } = await render(
      '/admin/users/2/edit',
      OTHER,
      (stub) => {
        stub.update.mockImplementation(() => (calls.push('data'), of(OTHER)));
        stub.resetPassword.mockImplementation(() => (calls.push('password'), of(undefined)));
      },
    );
    set('name', 'Altra');
    set('password', '1234567890');
    await submit();
    expect(calls).toEqual(['data', 'password']);
    expect(service.resetPassword).toHaveBeenCalledWith('2', '1234567890');
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '2'], { state: { saved: true } });
  });

  it('changes only the password without touching the data', async () => {
    const { service, navigate, set, submit } = await render('/admin/users/2/edit');
    set('password', '1234567890');
    await submit();
    expect(service.update).not.toHaveBeenCalled();
    expect(service.resetPassword).toHaveBeenCalledWith('2', '1234567890');
    expect(navigate).toHaveBeenCalledWith(['/admin/users', '2'], { state: { saved: true } });
  });

  it('does not change the password when saving the data fails', async () => {
    const { service, set, submit, errorOf } = await render('/admin/users/2/edit', OTHER, (stub) =>
      stub.update.mockImplementation(() => httpError(409, 'EMAIL_TAKEN')),
    );
    set('email', TAKEN_EXAMPLE_EMAIL);
    set('password', '1234567890');
    await submit();
    expect(errorOf('email').textContent).toContain('Ja hi ha un usuari');
    expect(service.resetPassword).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'reports a password failure, saying whether the data was saved: %s',
    async (withData) => {
      const { root, navigate, set, submit } = await render('/admin/users/2/edit', OTHER, (stub) =>
        stub.resetPassword.mockImplementation(() => httpError(500)),
      );
      if (withData) {
        set('name', 'Altra');
      }
      set('password', '1234567890');
      await submit();
      const alert = root.querySelector('.form-alert')!.textContent!;
      expect(alert).toContain("No s'ha pogut canviar la contrasenya.");
      expect(alert.includes("Les dades sí que s'han desat.")).toBe(withData);
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it.each(['/admin/users/new', '/admin/users/2/edit'])(
    'generates a secure password with the crypto API on %s',
    async (url) => {
      const random = vi.spyOn(Math, 'random');
      const secure = vi.spyOn(crypto, 'getRandomValues');
      const { field, click } = await render(url);
      const seen = new Set<string>();
      for (let i = 0; i < 50; i++) {
        await click('Generar una contrasenya');
        const value = field('password').value;
        seen.add(value);
        expect(value).toHaveLength(GENERATED_PASSWORD_LENGTH);
        expect(value).toHaveLength(16);
        expect(value).toMatch(/^[A-HJ-NP-Za-km-z2-9]+$/);
        expect(value).toMatch(/[A-Z]/);
        expect(value).toMatch(/[a-z]/);
        expect(value).toMatch(/[2-9]/);
      }
      expect(seen.size).toBe(50);
      expect(secure).toHaveBeenCalled();
      expect(random).not.toHaveBeenCalled();
      random.mockRestore();
      secure.mockRestore();
    },
  );
});
