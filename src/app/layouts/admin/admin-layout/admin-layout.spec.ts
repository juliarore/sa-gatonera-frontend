import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthUser } from '../../../core/auth/auth.models';
import { initials } from '../../../core/auth/auth.utils';
import { AuthService } from '../../../core/auth/auth.service';
import { AdminLayout } from './admin-layout';

describe('initials', () => {
  it.each([
    ['Anna Puig', 'AP'],
    ['  anna   maria  puig ', 'AP'],
    ['Anna', 'A'],
    ['', ''],
  ])('%j -> %j', (name, expected) => expect(initials(name)).toBe(expected));
});

describe('AdminLayout account block', () => {
  async function render() {
    const user = signal<AuthUser>({
      id: '1',
      name: 'Anna Puig',
      email: 'a@b.cat',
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
    expect(identity.querySelector('.menu__avatar')!.textContent).toBe('AP');
    expect(identity.querySelector('.menu__name')!.textContent).toBe('Anna Puig');
    expect(identity.querySelector('.menu__role')!.textContent).toBe('Gestor de continguts');
  });

  it('lists the profile link and the logout action below the identity', async () => {
    const { account } = await render();
    const items = Array.from(account.querySelectorAll('li > *'));
    expect(items.map((item) => item.tagName)).toEqual(['DIV', 'A', 'BUTTON']);
    expect(items[1].textContent).toContain('Gestió del perfil');
    expect(items[1].querySelector('.fa-user')).not.toBeNull();
    expect(items[2].textContent).toContain('Tanca la sessió');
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
    user.update((current) => ({ ...current, name: 'Berta Soler' }));
    await fixture.whenStable();
    expect(root.querySelector('.menu__name')!.textContent).toBe('Berta Soler');
    expect(root.querySelector('.menu__avatar')!.textContent).toBe('BS');
  });
});
