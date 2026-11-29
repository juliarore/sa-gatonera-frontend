import { DOCUMENT } from '@angular/common';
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
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { merge } from 'rxjs';
import {
  email,
  EMAIL_MAX_LENGTH,
  maxTrimmedLength,
  MESSAGE_MAX_LENGTH,
  PERSON_NAME_MAX_LENGTH,
  personName,
  phone,
  postalCode,
  requiredText,
} from '../../../../../shared/forms/validators';
import { CATALOG_PATH, PRIVACY_POLICY_PATH } from '../../../../../shared/navigation/routes';
import {
  ADOPTION_FORM_ERRORS,
  ADOPTION_FORM_TEXT,
  DETAILS_MAX_LENGTH,
  TOWN_MAX_LENGTH,
  WILLINGNESS_OPTIONS,
  YES_NO_OPTIONS,
} from './adoption-form.constants';
import { HOME_QUESTIONS } from '../../../../../shared/adoption/adoption-questions';
import {
  CreateAdoptionRequest,
  ProtectionsWillingness,
} from '../../../../../shared/adoption/adoption-request.models';
import { AdoptionRequestsService } from './adoption-requests.service';

type SubmitError = 'unavailable' | 'failed';

const ID_PREFIX = 'adoption-';

@Component({
  selector: 'app-adoption-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './adoption-form.html',
  styleUrl: './adoption-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdoptionForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly adoptionRequests = inject(AdoptionRequestsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly successAlert = viewChild<ElementRef<HTMLElement>>('successAlert');

  readonly catSlug = input.required<string>();

  protected readonly text = ADOPTION_FORM_TEXT;
  protected readonly homeQuestions = HOME_QUESTIONS;
  protected readonly yesNoOptions = YES_NO_OPTIONS;
  protected readonly willingnessOptions = WILLINGNESS_OPTIONS;
  protected readonly catalogPath = CATALOG_PATH;
  protected readonly privacyPath = PRIVACY_POLICY_PATH;

  protected readonly form = this.fb.group({
    firstName: ['', [requiredText, personName, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    lastName: ['', [requiredText, personName, maxTrimmedLength(PERSON_NAME_MAX_LENGTH)]],
    email: ['', [requiredText, email, maxTrimmedLength(EMAIL_MAX_LENGTH)]],
    phone: ['', [requiredText, phone]],
    postalCode: ['', [requiredText, postalCode]],
    town: ['', [requiredText, maxTrimmedLength(TOWN_MAX_LENGTH)]],
    hasOtherAnimals: this.fb.control<boolean | null>(null, Validators.required),
    otherAnimalsDetails: this.fb.control({ value: '', disabled: true }, [
      requiredText,
      maxTrimmedLength(DETAILS_MAX_LENGTH),
    ]),
    hasChildren: this.fb.control<boolean | null>(null, Validators.required),
    childrenDetails: this.fb.control({ value: '', disabled: true }, [
      requiredText,
      maxTrimmedLength(DETAILS_MAX_LENGTH),
    ]),
    hasAllergies: this.fb.control<boolean | null>(null, Validators.required),
    familyAgrees: this.fb.control<boolean | null>(null, Validators.required),
    hasCatExperience: this.fb.control<boolean | null>(null, Validators.required),
    hasWindowProtections: this.fb.control<boolean | null>(null, Validators.required),
    willingToInstallProtections: this.fb.control<ProtectionsWillingness | null>(
      { value: null, disabled: true },
      Validators.required,
    ),
    message: ['', maxTrimmedLength(MESSAGE_MAX_LENGTH)],
    privacyAccepted: [false, Validators.requiredTrue],
    website: [''],
  });

  private readonly formChange = toSignal(
    merge(...Object.values(this.form.controls).map((control) => control.events)),
  );
  private readonly attempted = signal(false);

  protected readonly sending = signal(false);
  protected readonly submitError = signal<SubmitError | null>(null);
  protected readonly succeeded = signal(false);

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

  protected readonly showDetails = computed(() => {
    this.formChange();
    return {
      otherAnimalsDetails: this.form.controls.otherAnimalsDetails.enabled,
      childrenDetails: this.form.controls.childrenDetails.enabled,
      willingToInstallProtections: this.form.controls.willingToInstallProtections.enabled,
    };
  });

  constructor() {
    this.toggleWhen(
      this.form.controls.hasOtherAnimals,
      this.form.controls.otherAnimalsDetails,
      true,
    );
    this.toggleWhen(this.form.controls.hasChildren, this.form.controls.childrenDetails, true);
    this.toggleWhen(
      this.form.controls.hasWindowProtections,
      this.form.controls.willingToInstallProtections,
      false,
      true,
    );
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.succeeded.set(false));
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
    this.submitError.set(null);
    this.succeeded.set(false);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      const [firstError] = Object.keys(this.errors());
      afterNextRender(() => this.document.getElementById(this.fieldId(firstError))?.focus(), {
        injector: this.injector,
      });
      return;
    }

    this.sending.set(true);
    this.adoptionRequests
      .create(this.requestBody())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.sending.set(false);
          this.attempted.set(false);
          this.form.reset();
          this.succeeded.set(true);
          afterNextRender(() => this.successAlert()?.nativeElement.focus(), {
            injector: this.injector,
          });
        },
        error: (error: unknown) => {
          this.sending.set(false);
          const notFound = error instanceof HttpErrorResponse && error.status === 404;
          this.submitError.set(notFound ? 'unavailable' : 'failed');
        },
      });
  }

  private toggleWhen<T>(
    source: FormControl<T>,
    target: AbstractControl,
    enabledValue: T,
    resetOnHide = false,
  ): void {
    source.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (value === enabledValue) {
        target.enable();
      } else {
        if (resetOnHide) {
          target.reset();
        }
        target.disable();
      }
    });
  }

  private message(name: string, control: AbstractControl): string {
    const messages = ADOPTION_FORM_ERRORS[name] ?? {};
    const key = Object.keys(control.errors ?? {}).find((error) => messages[error]);
    return key ? messages[key] : (messages['required'] ?? '');
  }

  private requestBody(): CreateAdoptionRequest {
    const value = this.form.getRawValue();
    return {
      catSlug: this.catSlug(),
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim(),
      phone: value.phone.trim(),
      postalCode: value.postalCode.trim(),
      town: value.town.trim(),
      message: value.message.trim() || undefined,
      hasOtherAnimals: value.hasOtherAnimals === true,
      otherAnimalsDetails: value.hasOtherAnimals ? value.otherAnimalsDetails.trim() : undefined,
      hasChildren: value.hasChildren === true,
      childrenDetails: value.hasChildren ? value.childrenDetails.trim() : undefined,
      hasAllergies: value.hasAllergies === true,
      familyAgrees: value.familyAgrees === true,
      hasCatExperience: value.hasCatExperience === true,
      hasWindowProtections: value.hasWindowProtections === true,
      willingToInstallProtections:
        value.hasWindowProtections === false
          ? (value.willingToInstallProtections ?? undefined)
          : undefined,
      privacyAccepted: true,
      website: value.website,
    };
  }
}
