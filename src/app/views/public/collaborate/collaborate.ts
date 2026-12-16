import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { Router, RouterLink, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { Breadcrumb, BreadcrumbItem } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { CONTACT_FORM_ANCHOR, CONTACT_PATH, HOME_PATH } from '../../../shared/navigation/routes';
import { COLLABORATE_CONTACT_PARAMS, COLLABORATE_IMAGES } from './collaborate.constants';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: 'Inici', link: HOME_PATH },
  { label: 'Col·labora' },
];

const DESCRIPTION =
  'Descobreix com col·laborar amb Sa Gatonera: donacions econòmiques i materials, voluntariat i com fer-te soci o sòcia.';

@Component({
  selector: 'app-collaborate-page',
  imports: [Breadcrumb, ResponsiveImage, RouterLink],
  templateUrl: './collaborate.html',
  styleUrl: './collaborate.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollaboratePage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly breadcrumb = BREADCRUMB;
  protected readonly images = COLLABORATE_IMAGES;
  protected readonly contactPath = CONTACT_PATH;
  protected readonly contactParams = COLLABORATE_CONTACT_PARAMS;
  protected readonly contactFragment = CONTACT_FORM_ANCHOR;

  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: DESCRIPTION });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));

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
