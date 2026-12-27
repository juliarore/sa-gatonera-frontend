import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { UserRole } from '../../../core/auth/auth.models';
import { AuthService } from '../../../core/auth/auth.service';
import { AdminUser } from './admin-user.models';
import { AdminUsersService } from './admin-users.service';
import { Users } from './users';
import { authStub, httpError, OTHER, SELF, stubDialog, usersServiceStub } from './users.testing';
import {
  EXAMPLE_USER,
  INACTIVE_EXAMPLE_NAME,
  SECOND_EXAMPLE_USER,
} from '../../../testing/example-users.testing';

describe('Users list', () => {
  beforeAll(stubDialog);

  async function render(list?: () => unknown) {
    const service = usersServiceStub();
    if (list) {
      service.list.mockImplementation(list as never);
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AdminUsersService, useValue: service },
        { provide: AuthService, useValue: authStub() },
      ],
    });
    const fixture = TestBed.createComponent(Users);
    await fixture.whenStable();
    return { fixture, service, root: fixture.nativeElement as HTMLElement };
  }

  it('shows the loading state', async () => {
    const { root } = await render(() => new Subject());
    expect(root.querySelector('[role="status"].state')!.textContent).toContain('Carregant');
  });

  it('shows the error state and retries', async () => {
    const { fixture, root, service } = await render(() => httpError(500));
    expect(root.querySelector('[role="alert"]')!.textContent).toContain("No s'han pogut carregar");
    service.list.mockImplementation(() => of([OTHER]) as never);
    root.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    expect(root.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('shows the empty state', async () => {
    const { root } = await render(() => of([]));
    expect(root.querySelector('table')).toBeNull();
    expect(root.textContent).toContain('Encara no hi ha cap usuari.');
  });

  it('renders the columns, pills, last login and links with table headers', async () => {
    const { root } = await render();
    const headers = Array.from(root.querySelectorAll('thead th')).map((th) => [
      th.getAttribute('scope'),
      th.textContent!.trim(),
    ]);
    expect(headers).toEqual(
      ['Nom', 'Correu electrònic', 'Rol', 'Estat', 'Últim accés', 'Accions'].map((label) => [
        'col',
        label,
      ]),
    );
    expect(root.querySelector('h1')!.textContent).toBe("Gestió d'usuaris");
    const [self, other] = Array.from(root.querySelectorAll('tbody tr'));
    expect(self.querySelector('th[scope="row"] a')!.getAttribute('href')).toBe('/admin/profile');
    expect(self.querySelector('.user__avatar')!.textContent).toBe('JR');
    expect(self.querySelector('.pill--available')!.textContent!.trim()).toBe('Administrador');
    expect(self.querySelector('.table__date')!.textContent).toContain('04/03/2026');
    expect(other.querySelector('.table__date')!.textContent!.trim()).toBe('Mai');
    expect(other.textContent).toContain('Actiu');
    expect(root.querySelector('.page-header a')!.getAttribute('href')).toBe('/admin/users/new');
  });

  it('links the name to the detail and the pencil straight to the edit page', async () => {
    const { root } = await render();
    const row = root.querySelectorAll('tbody tr')[1];
    const links = Array.from(row.querySelectorAll('a'), (link) => link.getAttribute('href'));
    expect(links).toEqual(['/admin/users/2', '/admin/users/2/edit']);
    const pencil = row.querySelector('.actions a.btn-icon')!;
    expect(pencil.getAttribute('aria-label')).toBe(`Editar ${SECOND_EXAMPLE_USER.name}`);
    expect(pencil.getAttribute('title')).toBe(`Editar ${SECOND_EXAMPLE_USER.name}`);
    expect(pencil.querySelector('.fa-pencil')).not.toBeNull();
  });

  const inactive = { ...OTHER, id: '3', name: INACTIVE_EXAMPLE_NAME, isActive: false };
  const rows = (root: HTMLElement) => Array.from(root.querySelectorAll('tbody tr'));
  const rowActions = (row: Element) =>
    Array.from(row.querySelectorAll('.actions > *'), (action) => [
      action.getAttribute('aria-label'),
      action.getAttribute('title'),
    ]);

  it('offers one state action per row, and only the pencil on the own account', async () => {
    const { root } = await render(() => of([SELF, OTHER, inactive]));
    const [self, active, disabled] = rows(root).map(rowActions);
    expect(self).toEqual([[`Editar ${EXAMPLE_USER.name}`, `Editar ${EXAMPLE_USER.name}`]]);
    expect(active[1]).toEqual([
      `Desactivar compte de ${SECOND_EXAMPLE_USER.name}`,
      `Desactivar compte de ${SECOND_EXAMPLE_USER.name}`,
    ]);
    expect(disabled[1]).toEqual([
      `Eliminar compte de ${INACTIVE_EXAMPLE_NAME}`,
      `Eliminar compte de ${INACTIVE_EXAMPLE_NAME}`,
    ]);
    expect(rows(root)[1].querySelector('.btn-icon--danger .fa-user-slash')).not.toBeNull();
    expect(rows(root)[2].querySelector('.btn-icon--danger .fa-trash')).not.toBeNull();
  });

  async function confirmRowAction(index: number, confirm: string) {
    const rendered = await render(() => of([OTHER, inactive]));
    const { fixture, root, service } = rendered;
    rows(root)[index].querySelector<HTMLButtonElement>('.btn-icon--danger')!.click();
    await fixture.whenStable();
    expect(service.setStatus).not.toHaveBeenCalled();
    expect(service.delete).not.toHaveBeenCalled();
    service.list.mockImplementation(() => of([OTHER]) as never);
    Array.from(root.querySelectorAll<HTMLButtonElement>('dialog button'))
      .find((button) => button.textContent!.trim() === confirm)!
      .click();
    await fixture.whenStable();
    expect(service.list).toHaveBeenCalledTimes(2);
    expect(root.querySelector('dialog')).toBeNull();
    expect(rows(root)).toHaveLength(1);
    return rendered;
  }

  it('confirms the deactivation, reloads and reports it', async () => {
    const { root, service } = await confirmRowAction(0, 'Desactivar');
    expect(service.setStatus).toHaveBeenCalledWith('2', false);
    expect(root.textContent).toContain('Compte desactivat');
  });

  it('confirms the deletion, reloads and reports it', async () => {
    const { root, service } = await confirmRowAction(1, 'Eliminar');
    expect(service.delete).toHaveBeenCalledWith('3');
    expect(root.textContent).toContain('Usuari eliminat');
  });

  it('sends the own row to the profile screens', async () => {
    const { root } = await render(() => of([{ ...SELF, id: 'ME' }]));
    const links = Array.from(root.querySelectorAll('tbody a'), (link) => link.getAttribute('href'));
    expect(links).toEqual(['/admin/profile', '/admin/profile/edit']);
  });

  describe('sorting', () => {
    const user = (
      id: string,
      name: string,
      email: string,
      role: UserRole,
      isActive: boolean,
    ): AdminUser => ({ ...OTHER, id, name, email, role, isActive });

    const unsorted = [
      user('1', 'Èric', 'dos@example.org', 'request_manager', true),
      user('2', 'berta', 'Carla@example.org', 'admin', false),
      user('3', 'Àngels', 'èlia@example.org', 'cat_manager', true),
      user('4', 'Carles', 'berta@example.org', 'content_manager', false),
    ];
    const DEFAULT_ORDER = ['1', '2', '3', '4'];
    const HEADERS = { name: 0, email: 1, role: 2, status: 3 };

    const order = (root: HTMLElement) =>
      rows(root).map((row) =>
        row.querySelector('.user__link')!.getAttribute('href')!.split('/').at(-1),
      );
    const ariaSorts = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('thead th'), (th) => th.getAttribute('aria-sort'));
    const button = (root: HTMLElement, column: number) =>
      root.querySelectorAll('thead th')[column].querySelector('button')!;

    async function renderUnsorted() {
      const rendered = await render(() => of(unsorted));
      const sort = async (column: number) => {
        button(rendered.root, column).click();
        await rendered.fixture.whenStable();
      };
      return { ...rendered, sort };
    }

    it('keeps the received order until a header is used', async () => {
      const { root } = await renderUnsorted();
      expect(order(root)).toEqual(DEFAULT_ORDER);
      expect(ariaSorts(root)).toEqual(['none', 'none', 'none', 'none', null, null]);
      expect(root.querySelectorAll('thead .fa-sort')).toHaveLength(4);
    });

    it.each([
      ['name', HEADERS.name, ['3', '2', '4', '1'], ['1', '4', '2', '3']],
      ['email', HEADERS.email, ['4', '2', '1', '3'], ['3', '1', '2', '4']],
      ['role', HEADERS.role, ['2', '4', '3', '1'], ['1', '3', '4', '2']],
      ['status', HEADERS.status, ['1', '3', '2', '4'], ['2', '4', '1', '3']],
    ])('sorts by %s both ways and then restores the order', async (_, column, asc, desc) => {
      const { root, sort } = await renderUnsorted();
      const expectState = (ids: string[], value: string, icon: string) => {
        expect(order(root)).toEqual(ids);
        const expected: (string | null)[] = ['none', 'none', 'none', 'none', null, null];
        expected[column] = value;
        expect(ariaSorts(root)).toEqual(expected);
        expect(button(root, column).querySelector('i')!.classList).toContain(icon);
      };
      await sort(column);
      expectState(asc, 'ascending', 'fa-sort-up');
      await sort(column);
      expectState(desc, 'descending', 'fa-sort-down');
      await sort(column);
      expectState(DEFAULT_ORDER, 'none', 'fa-sort');
    });

    it('starts ascending when another column is chosen', async () => {
      const { root, sort } = await renderUnsorted();
      await sort(HEADERS.name);
      await sort(HEADERS.name);
      await sort(HEADERS.email);
      expect(order(root)).toEqual(['4', '2', '1', '3']);
      expect(ariaSorts(root)).toEqual(['none', 'ascending', 'none', 'none', null, null]);
    });

    it('only reorders the rows, leaving headers, cells and count as they were', async () => {
      const { root, sort, service } = await renderUnsorted();
      const headers = () =>
        Array.from(root.querySelectorAll('thead th'), (th) => th.textContent!.trim());
      const cells = () => rows(root).map((row) => row.innerHTML.replace(/<!--.*?-->/g, ''));
      const before = { headers: headers(), cells: cells() };
      await sort(HEADERS.name);
      expect(headers()).toEqual(before.headers);
      expect(cells().sort()).toEqual([...before.cells].sort());
      expect(root.querySelector('.card__meta')!.textContent!.trim()).toBe('4 registres');
      expect(root.querySelectorAll('thead button')).toHaveLength(4);
      expect(service.list).toHaveBeenCalledTimes(1);
      expect(unsorted.map(({ id }) => id)).toEqual(DEFAULT_ORDER);
    });
  });
});
