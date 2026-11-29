import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  EMPTY,
  filter,
  map,
  switchMap,
  tap,
} from 'rxjs';
import { HOME_QUESTIONS, SAFETY_QUESTIONS } from '../../../shared/adoption/adoption-questions';
import { JOINT_ADOPTION_LABEL } from '../../../shared/cats/cat.constants';
import { maxTrimmedLength } from '../../../shared/forms/validators';
import { CAT_FORM_TEXT } from '../cats/cat.constants';
import { focusHeading } from '../shared/focus-heading';
import { DeleteDialog } from '../delete-dialog/delete-dialog';
import { AdminAdoptionRequestsService } from '../adoption-requests/admin-adoption-requests.service';
import {
  DELETE_ADOPTION_REQUEST_TEXT,
  INTERNAL_NOTES_MAX_LENGTH,
  ADOPTION_REQUEST_DETAIL_TEXT,
  ADOPTION_REQUEST_STATUS_LABELS,
  ADOPTION_REQUEST_STATUS_DESCRIPTIONS,
  ADOPTION_REQUEST_STATUS_OPTIONS,
  adoptionRequestTitle,
  WILLINGNESS_LABELS,
} from '../adoption-requests/admin-adoption-request.constants';
import {
  AdminAdoptionRequestDetail,
  AdoptionRequestStatus,
} from '../adoption-requests/admin-adoption-request.models';
import { StatusNotice, StatusNoticeMessage } from '../status-notice/status-notice';
import { ADMIN_TEXT } from '../shared/admin-text';
import { httpStatus } from '../shared/http-status';
import { bindAdminPageLabel } from '../../../layouts/admin-layout/admin-page-label';

@Component({
  selector: 'app-adoption-request-detail',
  imports: [NgTemplateOutlet, ReactiveFormsModule, RouterLink, DeleteDialog, StatusNotice],
  templateUrl: './adoption-request-detail.html',
  styleUrl: './adoption-request-detail.scss',
})
export class AdoptionRequestDetail {
  private readonly adminAdoptionRequests = inject(AdminAdoptionRequestsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly title = inject(Title);
  private readonly retry$ = new BehaviorSubject<void>(undefined);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly editButton = viewChild<ElementRef<HTMLElement>>('editButton');
  private readonly statusSelect = viewChild<ElementRef<HTMLElement>>('statusSelect');

  protected readonly text = ADOPTION_REQUEST_DETAIL_TEXT;
  protected readonly adoptionRequestTitle = adoptionRequestTitle;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly savingLabel = CAT_FORM_TEXT.saving;
  protected readonly deleteText = DELETE_ADOPTION_REQUEST_TEXT;
  protected readonly jointAdoptionLabel = JOINT_ADOPTION_LABEL;
  protected readonly homeQuestions = HOME_QUESTIONS;
  protected readonly safetyQuestions = SAFETY_QUESTIONS;
  protected readonly statusLabels = ADOPTION_REQUEST_STATUS_LABELS;
  protected readonly statusOptions = ADOPTION_REQUEST_STATUS_OPTIONS;
  protected readonly statusDescriptions = ADOPTION_REQUEST_STATUS_DESCRIPTIONS;
  protected readonly detailLabels = ADOPTION_REQUEST_DETAIL_TEXT.home.details;
  protected readonly willingnessLabels = WILLINGNESS_LABELS;

  protected readonly request = signal<AdminAdoptionRequestDetail | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly error = signal(false);
  protected readonly saving = signal(false);
  protected readonly saved = signal<StatusNoticeMessage | null>(null);
  protected readonly saveError = signal<string | null>(null);
  protected readonly editing = signal(false);
  protected readonly notesTooLong = signal(false);
  protected readonly deleting = signal(false);

  protected readonly form = this.fb.group({
    status: ['pending' as AdoptionRequestStatus],
    internalNotes: ['', maxTrimmedLength(INTERNAL_NOTES_MAX_LENGTH)],
  });

  protected readonly deleteRequest = () =>
    this.adminAdoptionRequests.delete(this.request()?.id ?? '');

  constructor() {
    bindAdminPageLabel(() => {
      const request = this.request();
      return this.loading() || !request ? null : adoptionRequestTitle(request.referenceNumber);
    });
    const id$ = this.route.paramMap.pipe(map((params) => params.get('id') ?? ''));

    combineLatest([id$, this.retry$])
      .pipe(
        filter(() => isPlatformBrowser(this.platformId)),
        tap(() => {
          this.loading.set(true);
          this.notFound.set(false);
          this.error.set(false);
          this.saved.set(null);
        }),
        switchMap(([id]) =>
          this.adminAdoptionRequests.getById(id).pipe(
            tap((request) => {
              this.show(request);
              this.loading.set(false);
              if (this.route.snapshot.queryParamMap.get('edit') === 'true') {
                this.startEdit();
                this.router.navigate([], {
                  relativeTo: this.route,
                  queryParams: { edit: null },
                  queryParamsHandling: 'merge',
                  replaceUrl: true,
                });
              }
            }),
            catchError((error: unknown) => {
              this.request.set(null);
              const status = httpStatus(error);
              if (status === 404 || status === 400) {
                this.notFound.set(true);
              } else {
                this.error.set(true);
              }
              this.loading.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();

    this.form.controls.internalNotes.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.notesTooLong.set(false));
  }

  protected startEdit(): void {
    this.editing.set(true);
    this.saved.set(null);
    this.focusAfterRender(this.statusSelect);
  }

  protected cancelEdit(): void {
    const request = this.request();
    if (request) {
      this.show(request);
    }
    this.stopEdit();
  }

  protected save(): void {
    const request = this.request();
    if (!request || this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.notesTooLong.set(true);
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    const { status, internalNotes } = this.form.getRawValue();

    this.adminAdoptionRequests
      .update(request.id, { status, internalNotes: internalNotes.trim() || null })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.show(updated);
          this.stopEdit();
          this.saved.set({ text: ADMIN_TEXT.saved });
        },
        error: (error: unknown) => {
          this.saving.set(false);
          const status = httpStatus(error);
          if (status === 404) {
            this.request.set(null);
            this.notFound.set(true);
          } else {
            this.saveError.set(status === 400 ? ADMIN_TEXT.badRequest : ADMIN_TEXT.saveError);
          }
        },
      });
  }

  protected onDeleted(): void {
    this.router.navigate(['/admin/adoption-requests'], { state: { deleted: true } });
  }

  protected onGone(): void {
    this.router.navigate(['/admin/adoption-requests'], { state: { gone: true } });
  }

  protected closeSaved(): void {
    this.saved.set(null);
    focusHeading(this.injector, this.heading);
  }

  protected reload(): void {
    this.retry$.next();
  }

  private stopEdit(): void {
    this.editing.set(false);
    this.saveError.set(null);
    this.notesTooLong.set(false);
    this.focusAfterRender(this.editButton);
  }

  private focusAfterRender(target: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }

  private show(request: AdminAdoptionRequestDetail): void {
    this.request.set(request);
    this.title.setTitle(this.text.pageTitle(request.referenceNumber));
    this.form.reset({ status: request.status, internalNotes: request.internalNotes ?? '' });
  }
}
