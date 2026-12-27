import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Profile as ProfileData } from '../../../core/auth/auth.models';
import { Profile } from './profile';
import { PROFILE_TEXT } from './profile.constants';
import { ProfileService } from './profile.service';
import { EXAMPLE_USER } from '../../../testing/example-users.testing';

const DATA: ProfileData = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'cat_manager',
  lastLoginAt: '2026-03-04T10:15:00.000Z',
};

describe('Profile (read)', () => {
  async function render(get: () => unknown) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProfileService, useValue: { get } }],
    });
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the fixed heading, a single edit button and one card with name, email and role', async () => {
    const root = await render(() => of(DATA));
    expect(root.querySelector('h1')!.textContent).toBe('Gestió del perfil');
    expect(root.querySelector('.cat-header .pill')).toBeNull();
    const actions = root.querySelectorAll('.cat-header__actions a, .cat-header__actions button');
    expect(actions).toHaveLength(1);
    expect(actions[0].getAttribute('href')).toBe('/admin/profile/edit');
    expect(actions[0].textContent).toContain('Editar');
    expect(actions[0].querySelector('.fa-pencil')).not.toBeNull();

    expect(root.querySelectorAll('.card')).toHaveLength(1);
    expect(root.querySelector('.card__title')!.textContent).toBe('Dades del compte');
    const rows = Array.from(root.querySelectorAll('.details__row')).map((row) => [
      row.querySelector('dt')!.textContent,
      row.querySelector('dd')!.textContent!.trim(),
    ]);
    expect(rows).toEqual([
      ['Nom', EXAMPLE_USER.name],
      ['Correu electrònic', EXAMPLE_USER.email],
      ['Rol', 'Gestor de gats'],
    ]);
  });

  it.each([
    ['admin', 'Administrador', 'available'],
    ['cat_manager', 'Gestor de gats', 'reserved'],
    ['request_manager', 'Gestor de sol·licituds', 'pending'],
    ['content_manager', 'Gestor de continguts', 'closed'],
  ] as const)(
    'shows the %s role as a written pill with its color',
    async (role, label, modifier) => {
      const root = await render(() => of({ ...DATA, role }));
      const pill = root.querySelector('.details .pill')!;
      expect(pill.textContent).toBe(label);
      expect(pill.classList.contains(`pill--${modifier}`)).toBe(true);
      expect(pill.classList.contains('pill--urgent')).toBe(false);
    },
  );

  it('has no forms, password data or removed hint', async () => {
    const root = await render(() => of(DATA));
    expect(root.querySelector('form, input')).toBeNull();
    expect(root.textContent).not.toMatch(/contrasenya|només els pot canviar|accés/i);
  });

  it('shows an alert with retry when loading fails', async () => {
    const root = await render(() => throwError(() => new Error()));
    expect(root.querySelector('[role="alert"]')!.textContent).toContain(PROFILE_TEXT.error);
    expect(root.querySelector('button')!.textContent).toContain('Torna-ho a provar');
  });
});
