import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { Profile as ProfileData } from '../../../core/auth/auth.models';
import { ProfileEdit } from './profile-edit';
import { PROFILE_SERVER_ERRORS, PROFILE_TEXT } from './profile.constants';
import { ProfileService } from './profile.service';
import { EDITED_EXAMPLE_NAME, EXAMPLE_USER } from '../../../testing/example-users.testing';

const DATA: ProfileData = {
  id: '1',
  name: EXAMPLE_USER.name,
  email: EXAMPLE_USER.email,
  role: 'cat_manager',
  lastLoginAt: null,
};

const httpError = (status: number, code?: string) =>
  throwError(() => new HttpErrorResponse({ status, error: code ? { code } : null }));

describe('ProfileEdit', () => {
  let service: {
    get: ReturnType<typeof vi.fn>;
    updateName: ReturnType<typeof vi.fn>;
    changePassword: ReturnType<typeof vi.fn>;
  };
  let fixture: ComponentFixture<ProfileEdit>;
  let root: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  async function render(get: () => unknown = () => of(DATA)) {
    service = {
      get: vi.fn(get),
      updateName: vi.fn((name: string) => of({ ...DATA, name })),
      changePassword: vi.fn(() => of(undefined)),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProfileService, useValue: service }],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ProfileEdit);
    root = fixture.nativeElement;
    document.body.append(root);
    await fixture.whenStable();
  }

  afterEach(() => root?.remove());

  const input = (id: string) => root.querySelector<HTMLInputElement>(`#profile-${id}`)!;
  const type = (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const fillPasswords = (current: string, next: string, confirm = next) => {
    type('currentPassword', current);
    type('newPassword', next);
    type('confirmPassword', confirm);
  };
  const errorOf = (id: string) =>
    root.querySelector(`#${input(id).getAttribute('aria-describedby')!.split(' ').at(-1)}`)!;
  const saved = () =>
    expect(navigate).toHaveBeenCalledWith(['/admin/profile'], { state: { saved: true } });

  it('renders a single form with a single submit, a cancel button and no back link', async () => {
    await render();
    expect(root.querySelectorAll('form')).toHaveLength(1);
    const buttons = Array.from(root.querySelectorAll('.actions button')).map((b) => [
      b.getAttribute('type'),
      b.textContent!.trim(),
    ]);
    expect(buttons).toEqual([
      ['submit', 'Desar els canvis'],
      ['button', 'Cancel·lar'],
    ]);
    expect(root.querySelector('.actions a')).toBeNull();
    expect(root.querySelector('h1')!.textContent).toContain(PROFILE_TEXT.editTitle);
    expect(input('name').value).toBe(EXAMPLE_USER.name);
  });

  it('always shows the three password fields and no help texts', async () => {
    await render();
    expect(root.querySelectorAll('input[type="password"]')).toHaveLength(3);
    expect(root.querySelector('.form-row__help, .form-note')).toBeNull();
    expect(root.textContent).not.toMatch(/Deixa els camps buits|Entre 10 i 128|establerta/);
    expect(root.querySelector('[aria-describedby]')).toBeNull();
    expect(Array.from(root.querySelectorAll('button')).map((b) => b.textContent!.trim())).toEqual([
      'Desar els canvis',
      'Cancel·lar',
    ]);
  });

  it('associates labels and uses the right autocomplete values', async () => {
    await render();
    for (const id of ['name', 'currentPassword', 'newPassword', 'confirmPassword']) {
      expect(root.querySelector(`label[for="profile-${id}"]`)).not.toBeNull();
    }
    expect(input('currentPassword').autocomplete).toBe('current-password');
    expect(input('newPassword').autocomplete).toBe('new-password');
    expect(input('confirmPassword').autocomplete).toBe('new-password');
  });

  it('cancel goes back to the profile without saving', async () => {
    await render();
    type('name', 'Altre');
    root.querySelector<HTMLButtonElement>('.actions .btn--secondary')!.click();
    expect(navigate).toHaveBeenCalledWith(['/admin/profile']);
    expect(service.updateName).not.toHaveBeenCalled();
    expect(service.changePassword).not.toHaveBeenCalled();
  });

  it('shows an error with retry when loading fails', async () => {
    await render(() => throwError(() => new Error()));
    expect(root.querySelector('[role="alert"]')!.textContent).toContain(PROFILE_TEXT.error);
  });

  describe('saving', () => {
    it('only the name: trims it and does not touch the password', async () => {
      await render();
      type('name', `  ${EDITED_EXAMPLE_NAME} `);
      await submit();
      expect(service.updateName).toHaveBeenCalledWith(EDITED_EXAMPLE_NAME);
      expect(service.changePassword).not.toHaveBeenCalled();
      saved();
    });

    it('only the password: does not save the name', async () => {
      await render();
      fillPasswords('old-password-1', 'new-password-1');
      await submit();
      expect(service.changePassword).toHaveBeenCalledWith({
        currentPassword: 'old-password-1',
        newPassword: 'new-password-1',
      });
      expect(service.updateName).not.toHaveBeenCalled();
      saved();
    });

    it('both: sends the password first and then the name', async () => {
      await render();
      const calls: string[] = [];
      service.changePassword.mockImplementation(() => {
        calls.push('password');
        return of(undefined);
      });
      service.updateName.mockImplementation((name: string) => {
        calls.push('name');
        return of({ ...DATA, name });
      });
      type('name', EDITED_EXAMPLE_NAME);
      fillPasswords('old-password-1', 'new-password-1');
      await submit();
      expect(calls).toEqual(['password', 'name']);
      saved();
    });

    it('nothing changed: no request, no notice, goes straight to the profile', async () => {
      await render();
      await submit();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(navigate).toHaveBeenCalledWith(['/admin/profile']);
      expect(navigate).not.toHaveBeenCalledWith(['/admin/profile'], expect.anything());
      expect(root.querySelector('[role="status"], [role="alert"]')).toBeNull();
    });

    it('a name identical after trimming counts as no change', async () => {
      await render();
      type('name', ` ${EXAMPLE_USER.name}  `);
      await submit();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(navigate).toHaveBeenCalledWith(['/admin/profile']);
    });

    it('wrong current password: shows it next to the field, focuses it and saves nothing else', async () => {
      await render();
      service.changePassword.mockReturnValue(httpError(400, 'INVALID_CURRENT_PASSWORD'));
      type('name', EDITED_EXAMPLE_NAME);
      fillPasswords('wrong-password', 'new-password-1');
      await submit();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(input('currentPassword').getAttribute('aria-invalid')).toBe('true');
      expect(errorOf('currentPassword').textContent).toContain('no és correcta');
      expect(document.activeElement).toBe(input('currentPassword'));
      expect(input('name').value).toBe(EDITED_EXAMPLE_NAME);
    });

    it('name fails after the password changed: tells so, clears the password fields and stays', async () => {
      await render();
      service.updateName.mockReturnValue(httpError(500));
      type('name', EDITED_EXAMPLE_NAME);
      fillPasswords('old-password-1', 'new-password-1');
      await submit();
      const alert = root.querySelector<HTMLElement>('[role="alert"]')!;
      expect(alert.textContent).toContain(PROFILE_SERVER_ERRORS.failed);
      expect(alert.textContent).toContain(PROFILE_TEXT.form.passwordChanged);
      expect(document.activeElement).toBe(alert);
      for (const id of ['currentPassword', 'newPassword', 'confirmPassword']) {
        expect(input(id).value).toBe('');
      }
      expect(navigate).not.toHaveBeenCalled();

      service.updateName.mockImplementation((name: string) => of({ ...DATA, name }));
      await submit();
      expect(service.changePassword).toHaveBeenCalledTimes(1);
      saved();
    });

    it('name failure without password change does not mention the password', async () => {
      await render();
      service.updateName.mockReturnValue(httpError(400));
      type('name', EDITED_EXAMPLE_NAME);
      await submit();
      const alert = root.querySelector('[role="alert"]')!;
      expect(alert.textContent).toContain(PROFILE_SERVER_ERRORS.badRequest);
      expect(alert.textContent).not.toContain(PROFILE_TEXT.form.passwordChanged);
    });

    it('rate limit on the password shows an alert and saves nothing else', async () => {
      await render();
      service.changePassword.mockReturnValue(httpError(429));
      type('name', EDITED_EXAMPLE_NAME);
      fillPasswords('old-password-1', 'new-password-1');
      await submit();
      expect(root.querySelector('[role="alert"]')!.textContent).toContain(
        PROFILE_SERVER_ERRORS.tooMany,
      );
      expect(service.updateName).not.toHaveBeenCalled();
    });

    it('marks the button busy and ignores a second submit while sending', async () => {
      await render();
      service.updateName.mockReturnValue(new Subject());
      type('name', EDITED_EXAMPLE_NAME);
      await submit();
      await submit();
      const button = root.querySelector('button[type="submit"]')!;
      expect(service.updateName).toHaveBeenCalledTimes(1);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.getAttribute('aria-busy')).toBe('true');
    });
  });

  describe('client validation', () => {
    it.each([
      ['empty', '   ', 'Introdueix el teu nom.'],
      ['too long', 'a'.repeat(101), 'més de 100'],
    ])('rejects a name that is %s, links the error and focuses it', async (_l, value, message) => {
      await render();
      type('name', value);
      await submit();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(input('name').getAttribute('aria-invalid')).toBe('true');
      expect(errorOf('name').textContent).toContain(message);
      expect(document.activeElement).toBe(input('name'));
    });

    it('does not validate the password while the card is closed', async () => {
      await render();
      type('name', EDITED_EXAMPLE_NAME);
      await submit();
      expect(root.querySelector('.form-row__message')).toBeNull();
    });

    it('only the current password filled requires the new and repeated ones', async () => {
      await render();
      type('currentPassword', 'autofilled-password');
      await submit();
      expect(navigate).not.toHaveBeenCalled();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(input('currentPassword').getAttribute('aria-invalid')).toBeNull();
      expect(input('newPassword').getAttribute('aria-invalid')).toBe('true');
      expect(input('confirmPassword').getAttribute('aria-invalid')).toBe('true');
      expect(errorOf('newPassword').textContent).toContain('Introdueix la contrasenya nova.');
      expect(errorOf('confirmPassword').textContent).toContain('Repeteix la contrasenya nova.');
      expect(document.activeElement).toBe(input('newPassword'));
    });

    it('only the current password filled does not save a changed name either', async () => {
      await render();
      type('name', EDITED_EXAMPLE_NAME);
      type('currentPassword', 'autofilled-password');
      await submit();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
    });

    it('a new password without the current one shows the required error on that field', async () => {
      await render();
      type('newPassword', 'new-password-1');
      type('confirmPassword', 'new-password-1');
      await submit();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(input('currentPassword').getAttribute('aria-invalid')).toBe('true');
      expect(errorOf('currentPassword').textContent).toContain('Introdueix la contrasenya actual.');
      expect(input('newPassword').getAttribute('aria-invalid')).toBeNull();
      expect(document.activeElement).toBe(input('currentPassword'));
    });

    it.each([
      ['only the new password', ['old-password-1', 'new-password-1', ''], 'confirmPassword'],
      ['only the repetition', ['old-password-1', '', 'new-password-1'], 'newPassword'],
      [
        'the new and the repeated without the current',
        ['', 'new-password-1', 'new-password-1'],
        'currentPassword',
      ],
    ])('requires the three fields when %s is filled', async (_l, [cur, next, rep], missing) => {
      await render();
      fillPasswords(cur, next, rep);
      await submit();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(input(missing).getAttribute('aria-invalid')).toBe('true');
    });

    it.each([
      ['too short', 'old-password-1', 'short', 'short', 'entre 10 i 128 caràcters'],
      ['too long', 'old-password-1', 'a'.repeat(129), 'a'.repeat(129), 'entre 10 i 128 caràcters'],
      ['not matching', 'old-password-1', 'long-enough-1', 'long-enough-2', 'no coincideixen'],
      [
        'equal to the current one',
        'old-password-1',
        'old-password-1',
        'old-password-1',
        'diferent',
      ],
    ])('rejects a new password that is %s', async (_l, current, next, confirm, message) => {
      await render();
      type('name', EDITED_EXAMPLE_NAME);
      fillPasswords(current, next, confirm);
      await submit();
      expect(service.changePassword).not.toHaveBeenCalled();
      expect(service.updateName).not.toHaveBeenCalled();
      expect(root.querySelector('.form-row__message')!.textContent).toContain(message);
    });
  });
});
