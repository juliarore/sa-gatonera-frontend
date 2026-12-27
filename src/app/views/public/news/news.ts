import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { PAGE_LABELS } from '../../../shared/navigation/routes';

@Component({
  selector: 'app-news-page',
  templateUrl: './news.html',
  styleUrl: './news.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  protected readonly pageLabels = PAGE_LABELS;
  constructor() {
    setPageSeo(PAGE_SEO.news);
  }
}
