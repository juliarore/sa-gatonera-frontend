import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEW_PHOTO_BASE, variantSrcset } from '../../../../shared/cats/cat-photo.testing';
import { imageUrl } from '../../../../shared/cats/image-url';
import { AdminCatsService } from '../admin-cats.service';
import { CatImage } from '../admin-cat.models';
import { AdminCatGallery } from './admin-cat-gallery';

const NEW_IMAGE: CatImage = {
  id: '1',
  imageUrl: `${NEW_PHOTO_BASE}-1272.jpg`,
  imageBase: NEW_PHOTO_BASE,
  width: 1600,
  height: 1000,
  altText: 'Nala dormint',
  displayOrder: 1,
};

const OLD_IMAGE: CatImage = {
  id: '2',
  imageUrl: '/uploads/cats/nala-old.jpeg',
  imageBase: null,
  width: null,
  height: null,
  altText: 'Nala jugant',
  displayOrder: 2,
};

describe('AdminCatGallery', () => {
  async function render(images: CatImage[]) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AdminCatsService, useValue: {} }],
    });
    const fixture = TestBed.createComponent(AdminCatGallery);
    fixture.componentRef.setInput('images', images);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('paints a picture with WebP and JPG for a new photo', async () => {
    const element = await render([NEW_IMAGE]);
    const base = imageUrl(NEW_PHOTO_BASE);
    const sources = Array.from(element.querySelectorAll('picture source'));
    const img = element.querySelector('picture img')!;

    expect(sources.map((source) => source.getAttribute('type'))).toEqual(['image/webp']);
    expect(sources[0].getAttribute('srcset')).toBe(variantSrcset(NEW_PHOTO_BASE, 'webp'));
    expect(sources[0].getAttribute('sizes')).toContain('260px');
    expect(img.getAttribute('src')).toBe(`${base}-1272.jpg`);
    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('1000');
    expect(img.getAttribute('alt')).toBe('Nala dormint');
  });

  it('keeps the plain image for an old photo', async () => {
    const element = await render([OLD_IMAGE]);
    const img = element.querySelector('img')!;

    expect(element.querySelector('picture')).toBeNull();
    expect(img.getAttribute('src')).toBe(imageUrl(OLD_IMAGE.imageUrl));
    expect(img.getAttribute('width')).toBe('800');
    expect(img.getAttribute('height')).toBe('600');
  });

  it('shows the alt text when a picture fails to load', async () => {
    const element = await render([NEW_IMAGE]);

    element.querySelector('picture img')!.dispatchEvent(new Event('error'));
    TestBed.tick();

    expect(element.querySelector('picture')).toBeNull();
    expect(element.querySelector('.photo__fallback')!.textContent).toContain('Nala dormint');
  });
});
