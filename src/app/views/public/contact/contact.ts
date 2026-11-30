import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ResponsiveImage } from '../../../shared/components/responsive-image/responsive-image';
import { ASIDE_IMAGE_SIZES } from '../../../shared/components/responsive-image/sizes';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../../shared/navigation/social-links';
import { CONTACT_PAGE_TEXT } from './contact.constants';
import { ContactForm } from './contact-form/contact-form';

@Component({
  selector: 'app-contact-page',
  imports: [ContactForm, ResponsiveImage],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  protected readonly text = CONTACT_PAGE_TEXT;
  protected readonly email = CONTACT_EMAIL;
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly asideImageSizes = ASIDE_IMAGE_SIZES;

  constructor() {
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: CONTACT_PAGE_TEXT.description });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }
}
