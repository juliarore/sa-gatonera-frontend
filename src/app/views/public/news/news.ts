import { ChangeDetectionStrategy, Component } from '@angular/core';
import { setPageDescription } from '../../../shared/seo/page-description';

const DESCRIPTION = "Novetats i notícies de Sa Gatonera, l'associació de gats de Blanes.";

@Component({
  selector: 'app-news-page',
  templateUrl: './news.html',
  styleUrl: './news.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  constructor() {
    setPageDescription(DESCRIPTION);
  }
}
