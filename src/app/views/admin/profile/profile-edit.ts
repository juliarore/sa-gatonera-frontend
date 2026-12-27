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
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { merge, Observable, of } from 'rxjs';
import { collectFieldErrors } from '../../../shared/forms/field-errors';
import {
  maxTrimmedLength,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PERSON_NAME_MAX_LENGTH,
  requiredText,
} from '../../../shared/forms/validators';
import { focusHeading } from '../../../shared/navigation/focus-heading';
import { ADMIN_PROFILE_PATH } from '../../../shared/navigation/routes';
import { ADMIN_TEXT } from '../shared/admin-text';
import { errorCode, httpStatus } from '../shared/http-status';
import {
  NAME_FORM_ERRORS,
  PASSWORD_FIELD_SERVER_ERRORS,
  PASSWORD_FORM_ERRORS,
  PasswordFieldServerError,
  PROFILE_SERVER_ERRORS,
  PROFILE_TEXT,
  ProfileServerError,
  SERVER_ERROR_CODES,
} from './profile.constants';
import { ProfileService } from './profile.service';

const ID_PREFIX = 'profile-';

const GROUP_ERROR_FIELDS: Record<string, string> = {
  newPassword: 'unchanged',
  confirmPassword: 'mismatch',
};

function passwordsValidator(group: AbstractControl): ValidationErrors | null {
  const { currentPassword, newPassword, confirmPassword } = group.value as Record<string, string>;
  return {
    ...(newPassword && newPassword === currentPassword ? { unchanged: true } : {}),
    ...(confirmPassword && confirmPassword !== newPassword ? { mismatch: true } : {}),
  };
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-profile-edit',
  templateUrl: './profile-edit.html',
  styleUrl: './profile-edit.scss',
})
export class ProfileEdit {
  private readonly service = inject(ProfileService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly alert = viewChild<ElementRef<HTMLElement>>('alert');
  private initialName = '';

  protected readonly text = PROFILE_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly serverErrors = PROFILE_SERVER_ERRORS;
  protected readonly passwordFields = [
    {
      name: 'currentPassword',
      label: PROFILE_TEXT.password.current,
      autocomplete: 'current-password',
    },
    { name: 'newPassword', label: PROFILE_TEXT.password.new, autocomplete: 'new-password' },
    { name: 'confirmPassword', label: PROFILE_TEXT.password.confirm, autocomplete: 'new-password' },
  ] as const;

  protected readonly loaded = signal(false);
  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);

  protected readonly form = this.fb.group({
    name: ['', [requiredText, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    password: this.fb.group(
      {
        currentPassword: ['', Validators.required],
        newPassword: [
          '',
          [
            Validators.required,
            Validators.minLength(PASSWORD_MIN_LENGTH),
            Validators.maxLength(PASSWORD_MAX_LENGTH),
          ],
        ],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordsValidator },
    ),
  });
  private readonly passwordGroup = this.form.controls.password;

  private readonly formChange = toSignal(
    merge(
      this.form.events,
      ...Object.values(this.form.controls.password.controls).map((c) => c.events),
    ),
  );
  private readonly attempted = signal(false);

  protected readonly saving = signal(false);
  protected readonly alertState = signal<{
    error: ProfileServerError;
    passwordChanged: boolean;
  } | null>(null);
  private readonly passwordFieldError = signal<PasswordFieldServerError | null>(null);

  protected readonly wantsPassword = computed(() => {
    this.formChange();
    return Object.values(this.passwordGroup.getRawValue()).some((value) => value !== '');
  });

  protected readonly nameErrors = computed(() => {
    this.formChange();
    return collectFieldErrors(
      { name: this.form.controls.name },
      this.attempted(),
      NAME_FORM_ERRORS,
    );
  });

  protected readonly passwordErrors = computed<Partial<Record<string, string>>>(() => {
    this.formChange();
    const errors = this.wantsPassword()
      ? collectFieldErrors(
          this.passwordGroup.controls,
          this.attempted(),
          PASSWORD_FORM_ERRORS,
          this.passwordGroup,
          GROUP_ERROR_FIELDS,
        )
      : {};
    const serverField = this.passwordFieldError();
    return serverField
      ? { ...errors, [serverField]: PASSWORD_FIELD_SERVER_ERRORS[serverField] }
      : errors;
  });

  constructor() {
    this.passwordGroup.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.passwordFieldError.set(null));
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.load();
    }
  }

  protected fieldId(name: string): string {
    return `${ID_PREFIX}${name}`;
  }

  protected errorId(name: string): string {
    return `${ID_PREFIX}${name}-error`;
  }

  protected describedBy(errors: Partial<Record<string, string>>, name: string): string | null {
    return errors[name] ? this.errorId(name) : null;
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.service
      .get()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.initialName = profile.name;
          this.form.reset({ name: profile.name });
          this.loaded.set(true);
          this.loading.set(false);
        },
        error: () => {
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
    void this.router.navigate([ADMIN_PROFILE_PATH]);
  }

  protected save(): void {
    if (this.saving()) {
      return;
    }
    this.attempted.set(true);
    this.alertState.set(null);
    this.passwordFieldError.set(null);
    this.form.markAllAsTouched();

    const changePassword = this.wantsPassword();
    const invalid =
      this.form.controls.name.invalid || (changePassword && this.passwordGroup.invalid);
    if (invalid) {
      const [firstError] = [
        ...Object.keys(this.nameErrors()),
        ...Object.keys(this.passwordErrors()),
      ];
      this.focusField(firstError);
      return;
    }

    const name = this.form.controls.name.value.trim();
    const changeName = name !== this.initialName;
    if (!changePassword && !changeName) {
      this.cancel();
      return;
    }

    this.saving.set(true);
    const { currentPassword, newPassword } = this.passwordGroup.getRawValue();
    const passwordStep: Observable<unknown> = changePassword
      ? this.service.changePassword({ currentPassword, newPassword })
      : of(null);
    passwordStep.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        if (changePassword) {
          this.passwordGroup.reset();
        }
        this.saveName(changeName ? name : null, changePassword);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const fieldError = this.serverFieldError(error);
        if (fieldError) {
          this.passwordFieldError.set(fieldError);
          this.focusField(fieldError);
          return;
        }
        this.showAlert(httpStatus(error), false);
      },
    });
  }

  private saveName(name: string | null, passwordChanged: boolean): void {
    const step: Observable<unknown> = name === null ? of(null) : this.service.updateName(name);
    step.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate([ADMIN_PROFILE_PATH], { state: { saved: true } });
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.showAlert(httpStatus(error), passwordChanged);
      },
    });
  }

  private showAlert(status: number, passwordChanged: boolean): void {
    this.alertState.set({ error: this.serverErrorKey(status), passwordChanged });
    afterNextRender(() => this.alert()?.nativeElement.focus(), { injector: this.injector });
  }

  private serverFieldError(error: unknown): PasswordFieldServerError | null {
    const code = httpStatus(error) === HttpStatusCode.BadRequest ? errorCode(error) : undefined;
    return (code && SERVER_ERROR_CODES[code]) || null;
  }

  private serverErrorKey(status: number): ProfileServerError {
    if (status === HttpStatusCode.BadRequest) {
      return 'badRequest';
    }
    return status === HttpStatusCode.TooManyRequests ? 'tooMany' : 'failed';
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
