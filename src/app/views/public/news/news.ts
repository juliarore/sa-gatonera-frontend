import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';

@Component({
  selector: 'app-news-page',
  templateUrl: './news.html',
  styleUrl: './news.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  constructor() {
    setPageSeo(PAGE_SEO.news);
  }
}
