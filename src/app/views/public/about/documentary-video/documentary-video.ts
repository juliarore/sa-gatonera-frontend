import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ResponsiveImage } from '../../../../shared/components/responsive-image/responsive-image';
import { ABOUT_IMAGES, ABOUT_VIDEO } from '../about.constants';

@Component({
  selector: 'app-documentary-video',
  imports: [ResponsiveImage],
  templateUrl: './documentary-video.html',
  styleUrl: './documentary-video.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentaryVideo {
  private readonly player = viewChild<ElementRef<HTMLIFrameElement>>('player');

  protected readonly video = ABOUT_VIDEO;
  protected readonly cover = ABOUT_IMAGES.video;
  protected readonly url = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    `https://www.youtube-nocookie.com/embed/${ABOUT_VIDEO.id}?autoplay=1`,
  );
  protected readonly playing = signal(false);

  constructor() {
    effect(() => this.player()?.nativeElement.focus());
  }
}
