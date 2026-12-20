import { TestBed } from '@angular/core/testing';
import {
  NEW_PHOTO,
  NEW_PHOTO_BASE,
  OLD_PHOTO,
  photoOfWidth,
  variantSrcset,
} from '../../../../../shared/cats/cat-photo.testing';
import { imageUrl } from '../../../../../shared/cats/image-url';
import { PublicCatImage } from '../../../../../shared/cats/public-cats.service';
import { CatGallery } from './cat-gallery';

const IMAGES = [
  { ...OLD_PHOTO, url: '/uploads/a.jpg', alt: 'A' },
  { ...OLD_PHOTO, url: '/uploads/b.jpg', alt: 'B' },
];
const SECOND_BASE = '/uploads/cats/b';
const NEW_IMAGES = [
  { ...NEW_PHOTO, alt: 'A' },
  { ...photoOfWidth(1000), url: `${SECOND_BASE}-1000.jpg`, imageBase: SECOND_BASE, alt: 'B' },
];

describe('CatGallery', () => {
  async function create(images: readonly PublicCatImage[] = IMAGES) {
    Element.prototype.scrollIntoView = () => undefined;
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const fixture = TestBed.createComponent(CatGallery);
    fixture.componentRef.setInput('images', images);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const photo = () =>
      Array.from(element.querySelectorAll<HTMLImageElement>('.gallery__photo')).at(-1)!;
    const arrows = element.querySelectorAll<HTMLButtonElement>('.gallery__arrow');
    return { fixture, element, photo, previous: arrows[0], next: arrows[1] };
  }

  afterEach(() => vi.unstubAllGlobals());

  it('shows the first photo without any fade', async () => {
    const { photo } = await create();

    expect(photo().alt).toBe('A');
    expect(photo().className).toBe('gallery__photo');
  });

  it('keeps the previous photo under the new one until it has loaded', async () => {
    const { fixture, element, photo, next } = await create();

    next.click();
    await fixture.whenStable();
    const photos = element.querySelectorAll<HTMLImageElement>('.gallery__photo');

    expect(photos).toHaveLength(2);
    expect(photos[0].alt).toBe('A');
    expect(photos[0].getAttribute('aria-hidden')).toBe('true');
    expect(photos[0].classList).not.toContain('gallery__photo--pending');
    expect(photo().alt).toBe('B');
    expect(photo().classList).toContain('gallery__photo--pending');
    expect(photo().classList).not.toContain('gallery__photo--fade');

    photo().dispatchEvent(new Event('load'));
    await fixture.whenStable();

    expect(photo().classList).not.toContain('gallery__photo--pending');
    expect(photo().classList).toContain('gallery__photo--fade');
    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(2);

    photo().dispatchEvent(new Event('animationend'));
    await fixture.whenStable();

    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(1);
    expect(photo().alt).toBe('B');
  });

  it('decodes the photo before fading it in', async () => {
    const { fixture, photo, next } = await create();

    next.click();
    await fixture.whenStable();
    let decoded!: () => void;
    photo().decode = () => new Promise<void>((resolve) => (decoded = resolve));
    photo().dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(photo().classList).toContain('gallery__photo--pending');

    decoded();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(photo().classList).toContain('gallery__photo--fade');
  });

  it('switches directly with reduced motion', async () => {
    const { fixture, element, photo, next } = await create();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    next.click();
    await fixture.whenStable();
    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(2);

    photo().dispatchEvent(new Event('load'));
    await fixture.whenStable();

    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(1);
    expect(photo().alt).toBe('B');
  });

  it('keeps the photo on screen when the new one fails to load', async () => {
    const { fixture, element, photo, next } = await create();

    next.click();
    await fixture.whenStable();
    photo().dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(photo().classList).not.toContain('gallery__photo--pending');
    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(2);
  });

  it('keeps showing the visible photo when switching again before the new one loads', async () => {
    const { fixture, element, photo, previous, next } = await create();

    next.click();
    await fixture.whenStable();
    previous.click();
    await fixture.whenStable();

    expect(element.querySelectorAll('.gallery__photo')).toHaveLength(1);
    expect(photo().alt).toBe('A');
    expect(photo().classList).not.toContain('gallery__photo--pending');
  });

  it('enters from the right when going forward and from the left when going back', async () => {
    const { fixture, element, photo, previous, next } = await create();
    const thumbs = element.querySelectorAll<HTMLButtonElement>('.gallery__thumb');

    next.click();
    await fixture.whenStable();
    expect(photo().classList).not.toContain('gallery__photo--prev');

    previous.click();
    await fixture.whenStable();
    expect(photo().alt).toBe('A');
    expect(photo().classList).toContain('gallery__photo--prev');

    thumbs[1].click();
    await fixture.whenStable();
    expect(photo().classList).not.toContain('gallery__photo--prev');

    thumbs[0].click();
    await fixture.whenStable();
    expect(photo().classList).toContain('gallery__photo--prev');
  });

  it('goes forward when the next arrow wraps around to the first photo', async () => {
    const { fixture, photo, next } = await create();

    next.click();
    await fixture.whenStable();
    next.click();
    await fixture.whenStable();

    expect(photo().alt).toBe('A');
    expect(photo().classList).not.toContain('gallery__photo--prev');
  });

  it('keeps the thumbnails and the arrows accessible', async () => {
    const { element, next } = await create();

    expect(next.getAttribute('aria-label')).toBe('Foto següent');
    expect(element.querySelectorAll('.gallery__thumb')).toHaveLength(2);
    expect(element.querySelector('.gallery__thumb')!.getAttribute('aria-current')).toBe('true');
  });

  it('paints pictures with WebP and JPG for new photos, without AVIF', async () => {
    const { element } = await create(NEW_IMAGES);
    const base = imageUrl(NEW_PHOTO_BASE);
    const main = element.querySelector('.gallery__main picture')!;
    const img = main.querySelector('img')!;

    expect(Array.from(main.querySelectorAll('source'), (source) => source.type)).toEqual([
      'image/webp',
    ]);
    expect(main.querySelector('source')!.getAttribute('srcset')).toBe(
      variantSrcset(NEW_PHOTO_BASE, 'webp'),
    );
    expect(main.querySelector('source')!.getAttribute('sizes')).toContain('636px');
    expect(img.getAttribute('src')).toBe(`${base}-1272.jpg`);
    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('1000');
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');

    const thumbs = element.querySelectorAll('.gallery__thumb picture');
    expect(thumbs).toHaveLength(2);
    expect(thumbs[1].querySelector('source')!.getAttribute('srcset')).toBe(
      variantSrcset(SECOND_BASE, 'webp', [480, 960, 1000]),
    );
    expect(thumbs[0].querySelector('source')!.getAttribute('sizes')).toBe('204px');
    expect(thumbs[0].querySelector('img')!.getAttribute('loading')).toBe('lazy');
  });

  it('keeps the plain images for old photos', async () => {
    const { element } = await create();

    expect(element.querySelector('picture')).toBeNull();
    expect(element.querySelector('.gallery__photo')!.getAttribute('srcset')).toBeNull();
  });

  it('keeps the transition and waits for the picture to load', async () => {
    const { fixture, element, next } = await create(NEW_IMAGES);
    const photos = () => element.querySelectorAll<HTMLElement>('.gallery__photo');
    const loading = () => photos()[photos().length - 1];

    expect(loading().className).toContain('gallery__photo');
    next.click();
    await fixture.whenStable();

    expect(photos()).toHaveLength(2);
    expect(photos()[0].getAttribute('aria-hidden')).toBe('true');
    expect(loading().classList).toContain('gallery__photo--pending');

    loading().querySelector('img')!.dispatchEvent(new Event('load'));
    await fixture.whenStable();

    expect(loading().classList).not.toContain('gallery__photo--pending');
    expect(loading().classList).toContain('gallery__photo--fade');

    loading().dispatchEvent(new Event('animationend'));
    await fixture.whenStable();

    expect(photos()).toHaveLength(1);
  });

  it('shows the placeholder when there are no photos', async () => {
    Element.prototype.scrollIntoView = () => undefined;
    const fixture = TestBed.createComponent(CatGallery);
    fixture.componentRef.setInput('images', []);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.gallery__photo')).toBeNull();
    expect(element.querySelector('.media-placeholder')).not.toBeNull();
  });
});
