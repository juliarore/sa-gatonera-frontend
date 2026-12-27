import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  EMPTY,
  filter,
  map,
  Observable,
  switchMap,
  tap,
} from 'rxjs';
import { bindAdminPageLabel } from '../../../layouts/admin/admin-page-label.service';
import { maxTrimmedLength } from '../../../shared/forms/validators';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { focusHeading } from '../../../core/focus-heading';
import { httpStatus } from '../shared/http.utils';
import {
  DELETE_REQUEST_TEXT,
  INTERNAL_NOTES_MAX_LENGTH,
  REQUEST_DETAIL_TEXT,
  requestTitle,
} from '../shared/request.constants';
import { StatusNoticeMessage } from '../shared/status-notice/status-notice';
import { RequestEditButton } from './request-edit-button';
import { RequestEditForm } from './request-edit-form';

interface RequestDetailItem {
  id: string;
  referenceNumber: string;
  status: string;
  internalNotes: string | null;
}

export interface RequestUpdate {
  status: string;
  internalNotes: string | null;
}

interface RequestDetailConfig<T> {
  listPath: string;
  get: (id: string) => Observable<T>;
  update: (id: string, body: RequestUpdate) => Observable<T>;
  remove: (id: string) => Observable<void>;
}

export const REQUEST_DETAIL = new InjectionToken<RequestDetailConfig<never>>('REQUEST_DETAIL');

@Directive()
export abstract class RequestDetail<T extends RequestDetailItem> {
  private readonly config = inject(REQUEST_DETAIL) as unknown as RequestDetailConfig<T>;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly title = inject(Title);
  private readonly retry$ = new BehaviorSubject<void>(undefined);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly editButton = viewChild(RequestEditButton);
  private readonly editForm = viewChild(RequestEditForm);

  protected readonly requestTitle = requestTitle;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly deleteText = DELETE_REQUEST_TEXT;
  protected readonly listPath = this.config.listPath;

  protected readonly request = signal<T | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly error = signal(false);
  protected readonly saving = signal(false);
  protected readonly saved = signal<StatusNoticeMessage | null>(null);
  protected readonly saveError = signal<string | null>(null);
  protected readonly editing = signal(false);
  protected readonly notesTooLong = signal(false);
  protected readonly deleting = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    status: [''],
    internalNotes: ['', maxTrimmedLength(INTERNAL_NOTES_MAX_LENGTH)],
  });

  protected readonly deleteRequest = () => this.config.remove(this.request()?.id ?? '');

  constructor() {
    bindAdminPageLabel(() => {
      const request = this.request();
      return this.loading() || !request ? null : requestTitle(request.referenceNumber);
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
          this.config.get(id).pipe(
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
    this.afterRender(() => this.editForm()?.focusStatus());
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

    this.config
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
    this.router.navigate([this.listPath], { state: { deleted: true } });
  }

  protected onGone(): void {
    this.router.navigate([this.listPath], { state: { gone: true } });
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
    this.afterRender(() => this.editButton()?.focus());
  }

  private afterRender(action: () => void): void {
    afterNextRender(action, { injector: this.injector });
  }

  private show(request: T): void {
    this.request.set(request);
    this.title.setTitle(REQUEST_DETAIL_TEXT.pageTitle(request.referenceNumber));
    this.form.reset({ status: request.status, internalNotes: request.internalNotes ?? '' });
  }
}
