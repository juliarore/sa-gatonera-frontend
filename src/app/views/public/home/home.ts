import { Component } from '@angular/core';
import { HomeAbout } from './home-about/home-about';
import { HomeCollaborate } from './home-collaborate/home-collaborate';
import { FeaturedCats } from '../../../shared/components/featured-cats/featured-cats';
import { FindCompanion } from './find-companion/find-companion';
import { Hero } from './hero/hero';
import { setPageDescription } from '../../../shared/seo/page-description';

const HOME_META_DESCRIPTION =
  "Sa Gatonera és una associació de voluntaris de Blanes dedicada a protegir els gats, cuidar les colònies felines i promoure l'adopció responsable.";

@Component({
  imports: [Hero, FeaturedCats, FindCompanion, HomeAbout, HomeCollaborate],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  constructor() {
    setPageDescription(HOME_META_DESCRIPTION);
  }
}
