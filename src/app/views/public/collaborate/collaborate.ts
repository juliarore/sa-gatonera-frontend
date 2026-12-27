import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { Breadcrumb, BreadcrumbItem } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { COLLABORATE_LABELS } from '../../../shared/collaborate/collaborate-options.constants';
import {
  CONTACT_FORM_ANCHOR,
  CONTACT_PATH,
  HOME_PATH,
  PAGE_LABELS,
} from '../../../shared/navigation/routes';
import { FadeIn } from '../../../shared/motion/fade-in';
import { COLLABORATE_CONTACT_PARAMS, COLLABORATE_IMAGES } from './collaborate.constants';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: PAGE_LABELS.home, link: HOME_PATH },
  { label: PAGE_LABELS.collaborate },
];

@Component({
  selector: 'app-collaborate-page',
  imports: [Breadcrumb, FadeIn, ResponsiveImage, RouterLink],
  templateUrl: './collaborate.html',
  styleUrl: './collaborate.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollaboratePage {
  protected readonly pageLabels = PAGE_LABELS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = COLLABORATE_IMAGES;
  protected readonly labels = COLLABORATE_LABELS;
  protected readonly contactPath = CONTACT_PATH;
  protected readonly contactParams = COLLABORATE_CONTACT_PARAMS;
  protected readonly contactFragment = CONTACT_FORM_ANCHOR;

  constructor() {
    setPageSeo(PAGE_SEO.collaborate);

    inject(Router)
      .events.pipe(
        filter((event): event is Scroll => event instanceof Scroll && !!event.anchor),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.focusSectionTitle(event.anchor));
  }

  private focusSectionTitle(id: string | null): void {
    const section = Array.from(this.host.nativeElement.querySelectorAll('section')).find(
      (candidate) => candidate.id === id,
    );
    section?.querySelector('h2')?.focus({ preventScroll: true });
  }
}
