import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { NEW_PHOTO_BASE, variantSrcset } from '../../../shared/cats/cat-photo.testing';
import { imageUrl } from '../../../shared/cats/image-url';
import { AdminCatsService } from './admin-cats.service';
import { AdminCat } from './admin-cat.models';
import { Cats } from './cats';

const NEW_CAT = {
  id: '1',
  name: 'Nala',
  slug: 'nala',
  gender: 'female',
  status: 'available',
  ageGroup: 'adult',
  ageLabel: '2 anys',
  entryDate: '2026-01-01',
  birthDate: '2024-01-01',
  isUrgent: false,
  isFeatured: false,
  isVisible: true,
  coverImageUrl: `${NEW_PHOTO_BASE}-1272.jpg`,
  coverImageAlt: 'Nala',
  coverImageBase: NEW_PHOTO_BASE,
} as AdminCat;

const OLD_CAT = {
  ...NEW_CAT,
  id: '2',
  name: 'Bruna',
  slug: 'bruna',
  coverImageUrl: '/uploads/cats/bruna-old.jpeg',
  coverImageBase: null,
} as AdminCat;

describe('Cats list photos', () => {
  async function render() {
    const page = { items: [NEW_CAT, OLD_CAT], total: 2, page: 1, limit: 10, totalPages: 1 };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AdminCatsService,
          useValue: { list: () => of(page), getFeaturedSummary: () => of({ count: 3 }) },
        },
      ],
    });
    const fixture = TestBed.createComponent(Cats);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return Array.from(element.querySelectorAll('.cat__avatar'));
  }

  it('uses the 480 variant of a new photo', async () => {
    const [avatar] = await render();
    const base = imageUrl(NEW_PHOTO_BASE);
    const source = avatar.querySelector('picture source')!;
    const img = avatar.querySelector('picture img')!;

    expect(source.getAttribute('type')).toBe('image/webp');
    expect(source.getAttribute('srcset')).toBe(variantSrcset(NEW_PHOTO_BASE, 'webp', [480]));
    expect(source.getAttribute('sizes')).toBe('48px');
    expect(img.getAttribute('src')).toBe(`${base}-480.jpg`);
    expect(img.getAttribute('width')).toBe('48');
    expect(img.getAttribute('height')).toBe('48');
  });

  it('keeps the plain image for an old photo', async () => {
    const [, avatar] = await render();
    const img = avatar.querySelector('img')!;

    expect(avatar.querySelector('picture')).toBeNull();
    expect(img.getAttribute('src')).toBe(imageUrl('/uploads/cats/bruna-old.jpeg'));
    expect(img.getAttribute('width')).toBe('48');
  });

  it('hides a photo that fails to load', async () => {
    const [avatar] = await render();
    const img = avatar.querySelector('picture img') as HTMLImageElement;

    img.dispatchEvent(new Event('error'));

    expect(img.hidden).toBe(true);
  });
});
