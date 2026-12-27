import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { AuthUser } from '../../../core/auth/auth.models';
import { initials } from '../../../core/auth/auth.utils';
import { AuthService } from '../../../core/auth/auth.service';
import { bindAdminPageLabel } from '../admin-page-label.service';
import { AdminLayout } from './admin-layout';
import { adminRoutes } from '../../../admin.routes';
import { EXAMPLE_USER, SECOND_EXAMPLE_USER } from '../../../testing/example-users.testing';

describe('initials', () => {
  it.each([
    [EXAMPLE_USER.name, 'JR'],
    ['  julia   maria  romero ', 'JR'],
    [EXAMPLE_USER.firstName, 'J'],
    ['', ''],
  ])('%j -> %j', (name, expected) => expect(initials(name)).toBe(expected));
});

describe('AdminLayout account block', () => {
  async function render() {
    const user = signal<AuthUser>({
      id: '1',
      name: EXAMPLE_USER.name,
      email: EXAMPLE_USER.email,
      role: 'content_manager',
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/profile', children: [] },
          { path: 'admin/profile/edit', children: [] },
        ]),
        { provide: AuthService, useValue: { user: user.asReadonly() } },
      ],
    });
    const fixture = TestBed.createComponent(AdminLayout);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, root, user, account: root.querySelector('#compte + ul')! };
  }

  it('shows a non-interactive identity block with decorative initials', async () => {
    const { account } = await render();
    const identity = account.querySelector<HTMLElement>('.menu__identity')!;
    expect(identity.querySelector('a, button, [tabindex]')).toBeNull();
    expect(identity.closest('a, button')).toBeNull();
    expect(identity.querySelector('.menu__avatar')!.getAttribute('aria-hidden')).toBe('true');
    expect(identity.querySelector('.menu__avatar')!.textContent).toBe('JR');
    expect(identity.querySelector('.menu__name')!.textContent).toBe(EXAMPLE_USER.name);
    expect(identity.querySelector('.menu__role')!.textContent).toBe('Gestor de continguts');
  });

  it('lists the profile link and the logout action below the identity', async () => {
    const { account } = await render();
    const items = Array.from(account.querySelectorAll('li > *'));
    expect(items.map((item) => item.tagName)).toEqual(['DIV', 'A', 'BUTTON']);
    expect(items[1].textContent).toContain('Gestió del perfil');
    expect(items[1].querySelector('.fa-user')).not.toBeNull();
    expect(items[2].textContent).toContain('Tancar la sessió');
  });

  it.each(['/admin/profile', '/admin/profile/edit'])(
    'marks the profile link as active on %s',
    async (url) => {
      const { fixture, account } = await render();
      const link = account.querySelector<HTMLAnchorElement>('a[href="/admin/profile"]')!;
      expect(link.classList.contains('menu__item--active')).toBe(false);

      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      expect(link.classList.contains('menu__item--active')).toBe(true);
      expect(link.getAttribute('aria-current')).toBe('page');
    },
  );

  it('updates the displayed name and initials when the session user changes', async () => {
    const { fixture, root, user } = await render();
    user.update((current) => ({ ...current, name: SECOND_EXAMPLE_USER.name }));
    await fixture.whenStable();
    expect(root.querySelector('.menu__name')!.textContent).toBe(SECOND_EXAMPLE_USER.name);
    expect(root.querySelector('.menu__avatar')!.textContent).toBe('JP');
  });
});

describe('AdminLayout users link', () => {
  it.each([
    ['admin', true],
    ['cat_manager', false],
    ['request_manager', false],
    ['content_manager', false],
  ] as const)('is in the account block only for admins: %s', async (role, visible) => {
    const user = signal<AuthUser>({
      id: '1',
      name: EXAMPLE_USER.name,
      email: EXAMPLE_USER.email,
      role,
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: user.asReadonly() } },
      ],
    });
    const fixture = TestBed.createComponent(AdminLayout);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#menu-principal + ul a[href="/admin/users"]')).toBeNull();
    const items = Array.from(root.querySelectorAll('#compte + ul li > *'), (item) =>
      item.textContent!.trim(),
    );
    expect(items.slice(1)).toEqual(
      visible
        ? ['Gestió del perfil', "Gestió d'usuaris", 'Tancar la sessió']
        : ['Gestió del perfil', 'Tancar la sessió'],
    );
  });
});

describe('AdminLayout breadcrumb', () => {
  @Component({ template: '' })
  class NamedPage {
    constructor() {
      bindAdminPageLabel(() => SECOND_EXAMPLE_USER.name);
    }
  }

  it('names the record crumb and links it from its edit page', async () => {
    const user = signal<AuthUser>({
      id: '1',
      name: EXAMPLE_USER.name,
      email: EXAMPLE_USER.email,
      role: 'admin',
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'admin',
            data: { breadcrumb: 'Tauler' },
            children: [
              {
                path: 'users/:id',
                data: { breadcrumb: 'Fitxa', namedByPage: true },
                children: [{ path: 'edit', data: { breadcrumb: 'Editar' }, component: NamedPage }],
              },
            ],
          },
        ]),
        { provide: AuthService, useValue: { user: user.asReadonly() } },
      ],
    });
    const fixture = TestBed.createComponent(AdminLayout);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/admin/users/2/edit');
    fixture.detectChanges();
    await fixture.whenStable();
    const crumbs = Array.from(
      fixture.nativeElement.querySelectorAll('.breadcrumb__item') as NodeListOf<HTMLElement>,
      (item) => [item.textContent!.trim(), item.querySelector('a')?.getAttribute('href') ?? null],
    );
    expect(crumbs).toEqual([
      ['Tauler', '/admin'],
      [SECOND_EXAMPLE_USER.name, '/admin/users/2'],
      ['Editar', null],
    ]);
  });
});

describe('AdminLayout unknown route', () => {
  @Component({ template: '' })
  class Page {}

  @Component({ imports: [RouterOutlet], template: '<router-outlet />' })
  class Root {}

  it('shows the 404 page inside the layout and keeps the admin out of search engines', async () => {
    const user = signal<AuthUser>({
      id: '1',
      name: EXAMPLE_USER.name,
      email: EXAMPLE_USER.email,
      role: 'admin',
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'admin',
            component: AdminLayout,
            children: [{ path: 'valid', component: Page }, adminRoutes.at(-1)!],
          },
        ]),
        { provide: AuthService, useValue: { user: user.asReadonly() } },
      ],
    });
    const fixture = TestBed.createComponent(Root);
    const router = TestBed.inject(Router);
    const robots = () => TestBed.inject(Meta).getTag("name='robots'")?.content;
    const open = async (url: string) => {
      await router.navigateByUrl(url);
      fixture.detectChanges();
      await fixture.whenStable();
    };

    await open('/admin/does/not-exist');
    expect(fixture.nativeElement.querySelector('.sidebar')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-not-found-page')).not.toBeNull();
    expect(router.url).toBe('/admin/does/not-exist');
    expect(robots()).toBe('noindex, nofollow');

    await open('/admin/valid');
    expect(fixture.nativeElement.querySelector('app-not-found-page')).toBeNull();
    expect(robots()).toBe('noindex, nofollow');
  });
});
