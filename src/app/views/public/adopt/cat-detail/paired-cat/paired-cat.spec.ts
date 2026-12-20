import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { variantSrcset } from '../../../../../shared/cats/cat-photo.testing';
import { imageUrl } from '../../../../../shared/cats/image-url';
import { PublicPairedCat } from '../../../../../shared/cats/public-cats.service';
import { PairedCat } from './paired-cat';

const NEW_CAT: PublicPairedCat = {
  slug: 'simba',
  name: 'Simba',
  gender: 'male',
  coverImageUrl: '/uploads/cats/simba-ab12cd-1272.jpg',
  coverImageBase: '/uploads/cats/simba-ab12cd',
  coverImageWidth: 1600,
  coverImageHeight: 1000,
};

const OLD_CAT: PublicPairedCat = {
  ...NEW_CAT,
  coverImageUrl: '/uploads/cats/simba-old.jpeg',
  coverImageBase: null,
  coverImageWidth: null,
  coverImageHeight: null,
};

describe('PairedCat image', () => {
  async function render(cat: PublicPairedCat) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PairedCat);
    fixture.componentRef.setInput('cat', cat);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('paints a picture with WebP and JPG for a new photo', async () => {
    const element = await render(NEW_CAT);
    const source = element.querySelector('picture source')!;
    const img = element.querySelector('picture img')!;

    expect(element.querySelectorAll('picture source')).toHaveLength(1);
    expect(source.getAttribute('type')).toBe('image/webp');
    expect(source.getAttribute('srcset')).toBe(variantSrcset('/uploads/cats/simba-ab12cd', 'webp'));
    expect(source.getAttribute('sizes')).toBe('96px');
    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('1000');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('keeps the plain image for an old photo', async () => {
    const element = await render(OLD_CAT);
    const img = element.querySelector('img')!;

    expect(element.querySelector('picture')).toBeNull();
    expect(img.getAttribute('src')).toBe(imageUrl(OLD_CAT.coverImageUrl!));
    expect(img.getAttribute('width')).toBe('180');
    expect(img.getAttribute('height')).toBe('180');
  });

  it('shows no image without a cover', async () => {
    const element = await render({ ...OLD_CAT, coverImageUrl: null });

    expect(element.querySelector('img')).toBeNull();
  });
});
