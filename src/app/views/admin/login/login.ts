import { DOCUMENT } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { merge } from 'rxjs';
import { EXPIRED_PARAM, RETURN_URL_PARAM } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { safeReturnUrl } from '../../../core/auth/auth.utils';
import { MAIN_CONTENT_ID } from '../../../core/page-focus.service';
import {
  email,
  EMAIL_MAX_LENGTH,
  maxTrimmedLength,
  requiredText,
} from '../../../shared/forms/validators';
import { ADMIN_PATH, HOME_PATH } from '../../../shared/navigation/routes';
import { httpStatus } from '../shared/http-status';
import {
  LOGIN_FORM_ERRORS,
  LOGIN_SERVER_ERRORS,
  LOGIN_TEXT,
  LoginServerError,
} from './login.constants';

const ID_PREFIX = 'login-';
const ROBOTS_SELECTOR = "name='robots'";

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnDestroy {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly meta = inject(Meta);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly serverAlert = viewChild<ElementRef<HTMLElement>>('serverAlert');

  protected readonly text = LOGIN_TEXT;
  protected readonly serverErrors = LOGIN_SERVER_ERRORS;
  protected readonly homePath = HOME_PATH;
  protected readonly mainId = MAIN_CONTENT_ID;
  protected readonly expired = this.route.snapshot.queryParamMap.get(EXPIRED_PARAM) === 'true';

  protected readonly form = this.fb.group({
    email: ['', [requiredText, email, maxTrimmedLength(EMAIL_MAX_LENGTH)]],
    password: ['', requiredText],
  });

  private readonly formChange = toSignal(
    merge(...Object.values(this.form.controls).map((control) => control.events)),
  );
  private readonly attempted = signal(false);

  protected readonly sending = signal(false);
  protected readonly serverError = signal<LoginServerError | null>(null);

  protected readonly errors = computed(() => {
    this.formChange();
    const attempted = this.attempted();
    const errors: Partial<Record<string, string>> = {};
    for (const [name, control] of Object.entries(this.form.controls)) {
      if (control.invalid && (control.touched || attempted)) {
        errors[name] = this.message(name, control);
      }
    }
    return errors;
  });

  constructor() {
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  ngOnDestroy(): void {
    this.meta.removeTag(ROBOTS_SELECTOR);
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

  protected submit(): void {
    if (this.sending()) {
      return;
    }
    this.attempted.set(true);
    this.serverError.set(null);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      const [firstError] = Object.keys(this.errors());
      afterNextRender(() => this.document.getElementById(this.fieldId(firstError))?.focus(), {
        injector: this.injector,
      });
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.sending.set(true);
    this.auth
      .login({ email: email.trim(), password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          const returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get(RETURN_URL_PARAM));
          void this.router.navigateByUrl(returnUrl ?? ADMIN_PATH);
        },
        error: (error: unknown) => {
          this.sending.set(false);
          this.serverError.set(this.serverErrorKey(httpStatus(error)));
          afterNextRender(() => this.serverAlert()?.nativeElement.focus(), {
            injector: this.injector,
          });
        },
      });
  }

  private serverErrorKey(status: number): LoginServerError {
    if (status === HttpStatusCode.Unauthorized) {
      return 'credentials';
    }
    return status === HttpStatusCode.TooManyRequests ? 'tooMany' : 'failed';
  }

  private message(name: string, control: AbstractControl): string {
    const messages = LOGIN_FORM_ERRORS[name] ?? {};
    const key = Object.keys(control.errors ?? {}).find((error) => messages[error]);
    return key ? messages[key] : (messages['required'] ?? '');
  }
}
