import { DOCUMENT } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { setAdminRobots } from '../../../shared/seo/admin-robots';
import { httpStatus } from '../shared/http.utils';
import {
  LOGIN_FORM_ERRORS,
  LOGIN_SERVER_ERRORS,
  LOGIN_TEXT,
  LoginServerError,
} from './login.constants';
import { controlChanges } from '../../../shared/forms/control-changes';
import { fieldIds } from '../../../shared/forms/field-ids';
import { focusAfterRender, focusFieldAfterRender } from '../../../core/focus-heading';
import { visibleFieldErrors } from '../../../shared/forms/public-form';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly serverAlert = viewChild<ElementRef<HTMLElement>>('serverAlert');

  protected readonly text = LOGIN_TEXT;
  protected readonly serverErrors = LOGIN_SERVER_ERRORS;
  protected readonly homePath = HOME_PATH;
  protected readonly mainId = MAIN_CONTENT_ID;
  protected readonly expired = this.route.snapshot.queryParamMap.get(EXPIRED_PARAM) === 'true';

  protected readonly ids = fieldIds('login');
  protected readonly form = this.fb.group({
    email: ['', [requiredText, email, maxTrimmedLength(EMAIL_MAX_LENGTH)]],
    password: ['', requiredText],
  });

  private readonly formChange = controlChanges(this.form);
  private readonly attempted = signal(false);

  protected readonly sending = signal(false);
  protected readonly serverError = signal<LoginServerError | null>(null);

  protected readonly errors = computed(() => {
    this.formChange();
    return visibleFieldErrors(this.form.controls, LOGIN_FORM_ERRORS, this.attempted());
  });

  constructor() {
    setPageSeo(PAGE_SEO.login);
    setAdminRobots();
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
      focusFieldAfterRender(this.injector, () =>
        this.document.getElementById(this.ids.fieldId(firstError)),
      );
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
          focusAfterRender(this.injector, () => this.serverAlert()?.nativeElement);
        },
      });
  }

  private serverErrorKey(status: number): LoginServerError {
    if (status === HttpStatusCode.Unauthorized) {
      return 'credentials';
    }
    return status === HttpStatusCode.TooManyRequests ? 'tooMany' : 'failed';
  }
}
