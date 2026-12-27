import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import {
  ASIDE_IMAGE_SIZES,
  PAGE_HERO_IMAGE_SIZES,
} from '../../../shared/components/responsive-image/image-sizes.constants';
import { PAGE_LABELS } from '../../../shared/navigation/routes';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../../shared/site/site-links.constants';
import { CONTACT_PAGE_TEXT } from './contact.constants';
import { ContactForm } from './contact-form/contact-form';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';
import { pageBreadcrumb } from '../../../shared/components/breadcrumb/page-breadcrumb';

@Component({
  selector: 'app-contact-page',
  imports: [Breadcrumb, ContactForm, ResponsiveImage],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  protected readonly heroSizes = PAGE_HERO_IMAGE_SIZES;
  protected readonly breadcrumb = pageBreadcrumb(PAGE_LABELS.contact);
  protected readonly text = CONTACT_PAGE_TEXT;
  protected readonly email = CONTACT_EMAIL;
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly asideImageSizes = ASIDE_IMAGE_SIZES;

  constructor() {
    setPageSeo(PAGE_SEO.contact);
  }
}
