import { isPlatformBrowser } from '@angular/common';
import {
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
import { Router, RouterLink } from '@angular/router';
import { ROLE_LABELS, ROLE_PILL_MODIFIERS } from '../../../core/auth/auth.constants';
import { Profile as ProfileData } from '../../../core/auth/auth.models';
import { focusHeading } from '../../../core/focus-heading';
import { ADMIN_PROFILE_PATH } from '../../../shared/navigation/routes';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { StatusNotice, StatusNoticeMessage } from '../shared/status-notice/status-notice';
import { PROFILE_TEXT } from './profile.constants';
import { ProfileService } from './profile.service';

@Component({
  imports: [RouterLink, StatusNotice],
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private readonly service = inject(ProfileService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private savedPending = inject(Router).currentNavigation()?.extras.state?.['saved'] === true;

  protected readonly text = PROFILE_TEXT;
  protected readonly adminText = ADMIN_TEXT;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly rolePills = ROLE_PILL_MODIFIERS;
  protected readonly editPath = `${ADMIN_PROFILE_PATH}/edit`;

  protected readonly profile = signal<ProfileData | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly saved = signal<StatusNoticeMessage | null>(null);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.load();
    }
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service
      .get()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.profile.set(profile);
          this.loading.set(false);
          if (this.savedPending) {
            this.savedPending = false;
            this.saved.set({ text: this.text.saved });
            this.focusHeading();
          }
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  protected retry(): void {
    this.load();
    this.focusHeading();
  }

  protected closeSaved(): void {
    this.saved.set(null);
    this.focusHeading();
  }

  protected hideSaved(): void {
    this.saved.set(null);
  }

  private focusHeading(): void {
    focusHeading(this.injector, this.heading);
  }
}
