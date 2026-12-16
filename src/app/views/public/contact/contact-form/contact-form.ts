import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { merge } from 'rxjs';
import { PrivacyConsent } from '../../../../shared/components/privacy-consent/privacy-consent';
import {
  CONTACT_REASON_PARAM,
  CONTACT_SUBJECT_LABELS,
  CONTACT_SUBJECTS,
  ContactSubject,
  CreateContactRequest,
  isContactSubject,
} from '../../../../shared/contact/contact-request.models';
import {
  clearSuccessOnChange,
  completeSubmission,
  visibleFieldErrors,
} from '../../../../shared/forms/public-form';
import {
  email,
  EMAIL_MAX_LENGTH,
  maxTrimmedLength,
  MESSAGE_MAX_LENGTH,
  PERSON_NAME_MAX_LENGTH,
  personName,
  requiredText,
} from '../../../../shared/forms/validators';
import { CONTACT_FORM_ANCHOR } from '../../../../shared/navigation/routes';
import { CONTACT_FORM_ERRORS, CONTACT_FORM_TEXT } from '../contact.constants';
import { ContactRequestsService } from './contact-requests.service';

type SubmitError = 'invalid' | 'tooMany' | 'failed';

const ID_PREFIX = 'contact-';
const BAD_REQUEST = 400;
const TOO_MANY_REQUESTS = 429;

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, PrivacyConsent],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly contactRequests = inject(ContactRequestsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly errorAlert = viewChild<ElementRef<HTMLElement>>('errorAlert');
  private readonly successAlert = viewChild<ElementRef<HTMLElement>>('successAlert');

  protected readonly text = CONTACT_FORM_TEXT;
  protected readonly anchor = CONTACT_FORM_ANCHOR;
  protected readonly subjects = CONTACT_SUBJECTS.map((value) => ({
    value,
    label: CONTACT_SUBJECT_LABELS[value],
  }));

  protected readonly form = this.fb.group({
    firstName: ['', [requiredText, personName, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    lastName: ['', [personName, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    email: ['', [requiredText, email, maxTrimmedLength(EMAIL_MAX_LENGTH)]],
    subject: this.fb.control<ContactSubject | ''>('', Validators.required),
    message: ['', [requiredText, maxTrimmedLength(MESSAGE_MAX_LENGTH)]],
    privacyAccepted: [false, Validators.requiredTrue],
    website: [''],
  });

  private readonly formChange = toSignal(
    merge(...Object.values(this.form.controls).map((control) => control.events)),
  );
  private readonly attempted = signal(false);
  private urlSubject: ContactSubject | '' = '';

  protected readonly sending = signal(false);
  protected readonly submitError = signal<SubmitError | null>(null);
  protected readonly succeeded = signal(false);

  protected readonly errors = computed(() => {
    this.formChange();
    return visibleFieldErrors(this.form.controls, CONTACT_FORM_ERRORS, this.attempted());
  });

  constructor() {
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const reason = params.get(CONTACT_REASON_PARAM);
        const subject = isContactSubject(reason) ? reason : '';
        this.urlSubject = subject;
        if (this.form.controls.subject.value !== subject) {
          this.form.controls.subject.setValue(subject);
        }
      });
    clearSuccessOnChange(this.form, this.succeeded);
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

  protected updateReasonParam(reason: string): void {
    void this.router.navigate([], {
      queryParams: { [CONTACT_REASON_PARAM]: reason || null },
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected submit(): void {
    if (this.sending()) {
      return;
    }
    this.attempted.set(true);
    this.submitError.set(null);
    this.succeeded.set(false);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.focusFirstInvalid();
      return;
    }

    this.sending.set(true);
    this.contactRequests
      .create(this.requestBody())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () =>
          completeSubmission(
            { sending: this.sending, attempted: this.attempted, succeeded: this.succeeded },
            this.form,
            this.injector,
            () => this.successAlert()?.nativeElement,
            { subject: this.urlSubject },
          ),
        error: (error: unknown) => {
          this.sending.set(false);
          this.submitError.set(this.handleError(error));
          this.focusAfterRender(() => this.errorAlert()?.nativeElement);
        },
      });
  }

  private handleError(error: unknown): SubmitError {
    if (!(error instanceof HttpErrorResponse)) {
      return 'failed';
    }
    if (error.status === TOO_MANY_REQUESTS) {
      return 'tooMany';
    }
    if (error.status === BAD_REQUEST && this.markServerErrors(error)) {
      return 'invalid';
    }
    return 'failed';
  }

  private markServerErrors(error: HttpErrorResponse): boolean {
    const messages: unknown = error.error?.message;
    const list = Array.isArray(messages) ? messages : [messages];
    let marked = false;
    for (const message of list) {
      const name = typeof message === 'string' ? message.split(' ')[0] : '';
      const control = name && name !== 'website' ? this.form.get(name) : null;
      if (control) {
        control.setErrors({ ...control.errors, server: true });
        marked = true;
      }
    }
    return marked;
  }

  private focusFirstInvalid(): void {
    const [firstError] = Object.keys(this.errors());
    this.focusAfterRender(() =>
      this.host.nativeElement.querySelector<HTMLElement>(`#${this.fieldId(firstError)}`),
    );
  }

  private focusAfterRender(target: () => HTMLElement | null | undefined): void {
    afterNextRender(() => target()?.focus(), { injector: this.injector });
  }

  private requestBody(): CreateContactRequest {
    const value = this.form.getRawValue();
    return {
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim() || undefined,
      email: value.email.trim(),
      subject: value.subject as ContactSubject,
      message: value.message.trim(),
      privacyAccepted: true,
      website: value.website,
    };
  }
}
