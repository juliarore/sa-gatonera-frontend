import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Breadcrumb, BreadcrumbItem } from '../../../shared/components/breadcrumb/breadcrumb';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { ASIDE_IMAGE_SIZES } from '../../../shared/components/responsive-image/image-sizes.constants';
import { HOME_PATH, PAGE_LABELS } from '../../../shared/navigation/routes';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../../shared/site/site-links.constants';
import { CONTACT_PAGE_TEXT } from './contact.constants';
import { ContactForm } from './contact-form/contact-form';
import { PAGE_SEO } from '../../../shared/seo/page-seo.constants';
import { setPageSeo } from '../../../shared/seo/page-seo';

const BREADCRUMB: readonly BreadcrumbItem[] = [
  { label: PAGE_LABELS.home, link: HOME_PATH },
  { label: PAGE_LABELS.contact },
];

@Component({
  selector: 'app-contact-page',
  imports: [Breadcrumb, ContactForm, ResponsiveImage],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  protected readonly breadcrumb = BREADCRUMB;
  protected readonly text = CONTACT_PAGE_TEXT;
  protected readonly email = CONTACT_EMAIL;
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly asideImageSizes = ASIDE_IMAGE_SIZES;

  constructor() {
    setPageSeo(PAGE_SEO.contact);
  }
}
