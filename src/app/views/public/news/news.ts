import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

const DESCRIPTION = "Novetats i notícies de Sa Gatonera, l'associació de gats de Blanes.";

@Component({
  selector: 'app-news-page',
  templateUrl: './news.html',
  styleUrl: './news.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: DESCRIPTION });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }
}
