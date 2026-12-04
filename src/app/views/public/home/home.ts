import { Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { HomeAbout } from './home-about/home-about';
import { HomeCollaborate } from './home-collaborate/home-collaborate';
import { FeaturedCats } from './featured-cats/featured-cats';
import { FindCompanion } from './find-companion/find-companion';
import { Hero } from './hero/hero';

const HOME_META_DESCRIPTION =
  "Sa Gatonera és una associació de voluntaris de Blanes dedicada a protegir els gats, cuidar les colònies felines i promoure l'adopció responsable.";

@Component({
  imports: [Hero, FeaturedCats, FindCompanion, HomeAbout, HomeCollaborate],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: HOME_META_DESCRIPTION });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }
}
