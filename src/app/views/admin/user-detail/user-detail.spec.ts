import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AdminUsersService } from '../users/admin-users.service';
import { httpError, OTHER, stubDialog, usersServiceStub } from '../users/users.testing';
import { UserDetail } from './user-detail';
import { SECOND_EXAMPLE_USER } from '../../../testing/example-users.testing';

describe('UserDetail', () => {
  beforeAll(stubDialog);

  async function render(
    get?: () => unknown,
    user = OTHER,
    prepare: (service: ReturnType<typeof usersServiceStub>) => void = () => {},
  ) {
    const service = usersServiceStub(user);
    if (get) {
      service.getById.mockImplementation(get as never);
    }
    prepare(service);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/users/:id', component: UserDetail },
          { path: '**', children: [] },
        ]),
        { provide: AdminUsersService, useValue: service },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await harness.navigateByUrl(`/admin/users/${user.id}`);
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;
    document.body.append(harness.fixture.nativeElement);
    const actions = () =>
      Array.from(root.querySelectorAll('.actions > *'), (action) => action.textContent!.trim());
    const click = async (label: string, scope = '') => {
      Array.from(root.querySelectorAll<HTMLButtonElement>(`${scope} button`))
        .find((button) => button.textContent!.trim() === label)!
        .click();
      await harness.fixture.whenStable();
    };
    return { service, navigate, root, actions, click };
  }

  afterEach(() => document.body.replaceChildren());

  it.each([
    ['active', OTHER, ['Editar', 'Desactivar compte']],
    ['inactive', { ...OTHER, isActive: false }, ['Editar', 'Reactivar compte', 'Eliminar compte']],
  ])('offers the actions of an %s account below the data', async (_case, user, expected) => {
    const { root, actions } = await render(undefined, user);
    expect(actions()).toEqual(expected);
    expect(root.querySelector('.cat-header')!.querySelector('a, button, .pill')).toBeNull();
    expect(root.querySelector('.sections + .actions a')!.getAttribute('href')).toBe(
      `/admin/users/${user.id}/edit`,
    );
  });

  it('deactivates after confirmation, staying on the page', async () => {
    const { service, navigate, root, actions, click } = await render();
    await click('Desactivar compte');
    expect(service.setStatus).not.toHaveBeenCalled();
    await click('Desactivar', 'dialog');
    expect(service.setStatus).toHaveBeenCalledWith('2', false);
    expect(root.querySelector('dialog')).toBeNull();
    expect(actions()).toEqual(['Editar', 'Reactivar compte', 'Eliminar compte']);
    expect(root.querySelector('.details .pill--adopted')!.textContent).toBe('Inactiu');
    expect(root.textContent).toContain('Compte desactivat');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('reactivates after a non-destructive confirmation', async () => {
    const { service, root, actions, click } = await render(undefined, {
      ...OTHER,
      isActive: false,
    });
    await click('Reactivar compte');
    expect(root.querySelector('dialog .btn--danger')).toBeNull();
    await click('Reactivar', 'dialog');
    expect(service.setStatus).toHaveBeenCalledWith('2', true);
    expect(actions()).toEqual(['Editar', 'Desactivar compte']);
    expect(root.textContent).toContain('Compte reactivat');
  });

  it('deletes after confirmation and returns to the list', async () => {
    const { service, navigate, root, click } = await render(undefined, {
      ...OTHER,
      isActive: false,
    });
    await click('Eliminar compte');
    await click('Cancel·lar', 'dialog');
    expect(root.querySelector('dialog')).toBeNull();
    expect(service.delete).not.toHaveBeenCalled();
    await click('Eliminar compte');
    await click('Eliminar', 'dialog');
    expect(service.delete).toHaveBeenCalledWith('2');
    expect(navigate).toHaveBeenCalledWith(['/admin/users'], { state: { deleted: true } });
  });

  it.each([
    ['LAST_ACTIVE_ADMIN', 'Ha de quedar com a mínim un administrador actiu.'],
    ['USER_STILL_ACTIVE', "Cal desactivar el compte abans d'eliminar-lo."],
    ['USER_IN_USE', 'No es pot eliminar: hi ha dades associades a aquest usuari.'],
    [undefined, "No s'ha pogut eliminar el compte. Torna-ho a provar."],
  ])('shows the message for %s inside the dialog', async (code, message) => {
    const { root, click } = await render(undefined, { ...OTHER, isActive: false }, (stub) =>
      stub.delete.mockImplementation(() => httpError(409, code)),
    );
    await click('Eliminar compte');
    await click('Eliminar', 'dialog');
    expect(root.querySelector('dialog [role="alert"]')!.textContent!.trim()).toBe(message);
  });

  it('returns to the list when acting on a user that no longer exists', async () => {
    const { navigate, click } = await render(undefined, OTHER, (stub) =>
      stub.setStatus.mockImplementation(() => httpError(404)),
    );
    await click('Desactivar compte');
    await click('Desactivar', 'dialog');
    expect(navigate).toHaveBeenCalledWith(['/admin/users'], {
      state: { gone: true },
      replaceUrl: true,
    });
  });

  it('shows the data card', async () => {
    const { root } = await render();
    const rows = Array.from(root.querySelectorAll('.details__row')).map((row) => [
      row.querySelector('dt')!.textContent,
      row.querySelector('dd')!.textContent!.trim(),
    ]);
    expect(rows).toEqual([
      ['Nom', SECOND_EXAMPLE_USER.name],
      ['Correu electrònic', SECOND_EXAMPLE_USER.email],
      ['Rol', 'Gestor de gats'],
      ['Estat', 'Actiu'],
      ['Últim accés', 'Mai'],
    ]);
  });

  it('returns to the list when the user no longer exists', async () => {
    const { navigate } = await render(() => httpError(404));
    expect(navigate).toHaveBeenCalledWith(['/admin/users'], {
      state: { gone: true },
      replaceUrl: true,
    });
  });
});
