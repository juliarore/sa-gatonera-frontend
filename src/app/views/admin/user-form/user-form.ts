import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { merge, Observable, of } from 'rxjs';
import { ROLE_LABELS } from '../../../core/auth/auth.constants';
import { UserRole } from '../../../core/auth/auth.models';
import { Announcer } from '../../../shared/components/announcer/announcer';
import { collectFieldErrors } from '../shared/field-errors';
import {
  email,
  EMAIL_MAX_LENGTH,
  maxTrimmedLength,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PERSON_NAME_MAX_LENGTH,
  requiredText,
} from '../../../shared/forms/validators';
import { bindAdminPageLabel } from '../../../layouts/admin/admin-page-label.service';
import { focusHeading } from '../../../core/focus-heading';
import { ADMIN_USERS_PATH } from '../../../shared/navigation/routes';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { httpStatus } from '../shared/http.utils';
import { AdminUsersService } from '../users/admin-users.service';
import { userServerError } from '../users/user-server-error.utils';
import { generatePassword } from '../users/generate-password.utils';
import {
  USER_DETAIL_TEXT,
  USER_FIELD_LABELS,
  USER_FORM_ERRORS,
  USER_FORM_TEXT,
  USER_SERVER_ERRORS,
} from '../users/admin-user.constants';
import { AdminUser, UserChanges } from '../users/admin-user.models';

type UserFormMode = 'create' | 'edit';

const ID_PREFIX = 'user-';
@Component({
  imports: [ReactiveFormsModule, Announcer],
  selector: 'app-user-form',
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm {
  private readonly service = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly snapshot = inject(ActivatedRoute).snapshot;
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly alert = viewChild<ElementRef<HTMLElement>>('alert');
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly mode = this.snapshot.data['mode'] as UserFormMode;
  private readonly id = this.snapshot.paramMap.get('id') ?? '';

  protected readonly text = USER_FORM_TEXT;
  protected readonly labels = USER_FIELD_LABELS;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly passwordLabel =
    this.mode === 'edit' ? USER_FORM_TEXT.newPassword : USER_FORM_TEXT.password;
  protected readonly loadingText = USER_DETAIL_TEXT.loading;
  protected readonly loadErrorText = USER_DETAIL_TEXT.error;
  protected readonly roleOptions = Object.entries(ROLE_LABELS) as [UserRole, string][];
  protected readonly user = signal<AdminUser | null>(null);
  protected readonly loading = signal(this.mode !== 'create');
  protected readonly loadError = signal(false);
  protected readonly title = computed(() => {
    const user = this.user();
    return user ? USER_FORM_TEXT.editHeading(user.name) : USER_FORM_TEXT.headings[this.mode];
  });
  protected readonly form = this.fb.group({
    name: ['', [requiredText, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    email: ['', [requiredText, email, maxTrimmedLength(EMAIL_MAX_LENGTH)]],
    role: ['' as UserRole | '', Validators.required],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(PASSWORD_MIN_LENGTH),
        Validators.maxLength(PASSWORD_MAX_LENGTH),
      ],
    ],
  });

  private readonly formChange = toSignal(
    merge(this.form.events, ...Object.values(this.form.controls).map((c) => c.events)),
  );
  private readonly attempted = signal(false);
  private readonly emailTaken = signal(false);

  protected readonly saving = signal(false);
  protected readonly announcement = signal('');
  protected readonly alertMessage = signal<{ error: string; dataSaved: boolean } | null>(null);

  protected readonly wantsPassword = computed(() => {
    this.formChange();
    const { password } = this.form.controls;
    return password.value !== '';
  });

  protected readonly errors = computed<Partial<Record<string, string>>>(() => {
    this.formChange();
    const { password, ...data } = this.form.controls;
    const validated = this.mode === 'edit' && !this.wantsPassword() ? data : this.form.controls;
    const errors = collectFieldErrors(validated, this.attempted(), USER_FORM_ERRORS);
    return this.emailTaken()
      ? { ...errors, email: USER_SERVER_ERRORS['EMAIL_TAKEN'].message }
      : errors;
  });

  constructor() {
    const { email: emailControl } = this.form.controls;
    emailControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.emailTaken.set(false));

    bindAdminPageLabel(() => this.user()?.name ?? null);
    if (this.mode === 'edit' && isPlatformBrowser(inject(PLATFORM_ID))) {
      this.load();
    }
  }

  protected fieldId(name: string): string {
    return `${ID_PREFIX}${name}`;
  }

  protected errorId(name: string): string {
    return `${ID_PREFIX}${name}-error`;
  }

  protected describedBy(name: string): string | null {
    return this.errors()[name] ? this.errorId(name) : null;
  }

  protected passwordDescribedBy(): string {
    const help = `${this.fieldId('password')}-help`;
    return [help, this.describedBy('password')].filter(Boolean).join(' ');
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.service
      .getById(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user) => this.onLoaded(user),
        error: (error: unknown) => {
          if (httpStatus(error) === HttpStatusCode.NotFound) {
            this.leaveGone();
            return;
          }
          this.loadError.set(true);
          this.loading.set(false);
        },
      });
  }

  protected retry(): void {
    this.load();
    focusHeading(this.injector, this.heading);
  }

  protected cancel(): void {
    void this.router.navigate(
      this.mode === 'create' ? [ADMIN_USERS_PATH] : [ADMIN_USERS_PATH, this.id],
    );
  }

  protected generate(): void {
    this.form.controls.password.setValue(generatePassword());
    this.announcement.set('');
    afterNextRender(() => this.announcement.set(USER_FORM_TEXT.generated), {
      injector: this.injector,
    });
  }

  protected save(): void {
    if (this.saving()) {
      return;
    }
    this.attempted.set(true);
    this.alertMessage.set(null);
    this.emailTaken.set(false);
    this.form.markAllAsTouched();

    const [firstError] = Object.keys(this.errors());
    if (firstError) {
      this.focusField(firstError);
      return;
    }

    if (this.mode === 'create') {
      this.createUser();
    } else {
      this.saveChanges();
    }
  }

  private onLoaded(user: AdminUser): void {
    this.user.set(user);
    this.form.patchValue({ name: user.name, email: user.email, role: user.role });
    this.loading.set(false);
  }

  private createUser(): void {
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.service
      .create({
        name: value.name.trim(),
        email: value.email.trim().toLowerCase(),
        role: value.role as UserRole,
        password: value.password,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ id }) =>
          void this.router.navigate([ADMIN_USERS_PATH, id], { state: { created: true } }),
        error: (error: unknown) => this.onSaveError(error),
      });
  }

  private saveChanges(): void {
    const changes = this.changes();
    const password = this.wantsPassword() ? this.form.controls.password.value : null;
    const changesData = Object.keys(changes).length > 0;
    if (!changesData && password === null) {
      this.cancel();
      return;
    }

    this.saving.set(true);
    const data: Observable<AdminUser | null> = changesData
      ? this.service.update(this.id, changes)
      : of(null);
    data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (updated) => {
        if (updated) {
          this.user.set(updated);
        }
        if (password === null) {
          this.leaveSaved();
        } else {
          this.savePassword(password, changesData);
        }
      },
      error: (error: unknown) => this.onSaveError(error),
    });
  }

  private savePassword(password: string, dataSaved: boolean): void {
    this.service
      .resetPassword(this.id, password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.leaveSaved(),
        error: (error: unknown) => {
          this.saving.set(false);
          if (httpStatus(error) === HttpStatusCode.NotFound) {
            this.leaveGone();
            return;
          }
          this.showAlert(
            userServerError(error)?.message ?? USER_FORM_TEXT.passwordFailed,
            dataSaved,
          );
        },
      });
  }

  private changes(): UserChanges {
    const value = this.form.getRawValue();
    const name = value.name.trim();
    const emailValue = value.email.trim().toLowerCase();
    const original = this.user()!;
    return {
      ...(name !== original.name ? { name } : {}),
      ...(emailValue !== original.email ? { email: emailValue } : {}),
      ...(value.role !== original.role ? { role: value.role as UserRole } : {}),
    };
  }

  private leaveSaved(): void {
    void this.router.navigate([ADMIN_USERS_PATH, this.id], { state: { saved: true } });
  }

  private onSaveError(error: unknown): void {
    this.saving.set(false);
    const status = httpStatus(error);
    if (status === HttpStatusCode.NotFound) {
      this.leaveGone();
      return;
    }
    const known = userServerError(error);
    if (known?.field === 'email') {
      this.emailTaken.set(true);
      this.focusField(known.field);
      return;
    }
    this.showAlert(
      known?.message ??
        (status === HttpStatusCode.BadRequest ? ADMIN_TEXT.badRequest : ADMIN_TEXT.saveError),
      false,
    );
  }

  private showAlert(error: string, dataSaved: boolean): void {
    this.alertMessage.set({ error, dataSaved });
    afterNextRender(() => this.alert()?.nativeElement.focus(), { injector: this.injector });
  }

  private leaveGone(): void {
    void this.router.navigate([ADMIN_USERS_PATH], { state: { gone: true }, replaceUrl: true });
  }

  private focusField(name: string): void {
    afterNextRender(
      () => {
        const field = this.document.getElementById(this.fieldId(name));
        field?.blur();
        field?.focus();
      },
      { injector: this.injector },
    );
  }
}
