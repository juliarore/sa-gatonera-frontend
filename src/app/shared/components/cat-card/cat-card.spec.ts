import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { CatPhoto, toCatPhoto } from '../../cats/cat-photo';
import { NEW_PHOTO, NEW_PHOTO_BASE, OLD_PHOTO, variantSrcset } from '../../cats/cat-photo.testing';
import { imageUrl } from '../../cats/image-url';
import { CatCard } from './cat-card';

const NEW_CARD_PHOTO = toCatPhoto(NEW_PHOTO);
const OLD_CARD_PHOTO = toCatPhoto(OLD_PHOTO);

describe('CatCard image', () => {
  async function create(image: CatPhoto, eager = false) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CatCard);
    fixture.componentRef.setInput('name', 'Nala');
    fixture.componentRef.setInput('gender', 'female');
    fixture.componentRef.setInput('age', '2 anys');
    fixture.componentRef.setInput('link', ['/nala']);
    fixture.componentRef.setInput('image', image);
    fixture.componentRef.setInput('eager', eager);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('paints a picture with WebP and JPG for a new photo, without AVIF', async () => {
    const element = await create(NEW_CARD_PHOTO);
    const sources = Array.from(element.querySelectorAll('source'));
    const img = element.querySelector('picture img')!;

    expect(sources.map((source) => source.type)).toEqual(['image/webp']);
    expect(sources[0].getAttribute('srcset')).toBe(variantSrcset(NEW_PHOTO_BASE, 'webp'));
    expect(sources[0].getAttribute('sizes')).toBe(
      '(width < 768px) calc(100vw - 48px), (width < 1024px) calc((100vw - 72px) / 2), (width < 1280px) calc((100vw - 176px) / 3), (width < 1440px) calc((100vw - 208px) / 3), 411px',
    );
    expect(img.getAttribute('srcset')).toBe(variantSrcset(NEW_PHOTO_BASE, 'jpg'));
    expect(img.getAttribute('src')).toBe(imageUrl(`${NEW_PHOTO_BASE}-1272.jpg`));
    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('1000');
    expect(img.getAttribute('alt')).toBe('Nala');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('loads the first cards eagerly', async () => {
    const element = await create(NEW_CARD_PHOTO, true);

    expect(element.querySelector('picture img')!.getAttribute('loading')).toBe('eager');
  });

  it('keeps the plain image for an old photo', async () => {
    const element = await create(OLD_CARD_PHOTO);
    const img = element.querySelector('img')!;

    expect(element.querySelector('picture')).toBeNull();
    expect(img.getAttribute('src')).toBe(imageUrl('/uploads/cats/nala-old.jpeg'));
    expect(img.getAttribute('srcset')).toBeNull();
    expect(img.getAttribute('width')).toBe('822');
    expect(img.getAttribute('height')).toBe('500');
  });
});

describe('CatCard tags', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'fonts');
  });

  it('shows every tag again once the rows stop being measured', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: Promise.resolve() },
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CatCard);
    fixture.componentRef.setInput('name', 'Nala');
    fixture.componentRef.setInput('gender', 'female');
    fixture.componentRef.setInput('age', '2 anys');
    fixture.componentRef.setInput('link', ['/nala']);
    fixture.componentRef.setInput('tags', ['Dòcil', 'Juganera', 'Tranquil·la']);
    fixture.componentRef.setInput('tagRows', 2);
    await fixture.whenStable();
    const hidden = () => fixture.nativeElement.querySelectorAll('.cat-card__tag--hidden').length;

    expect(hidden()).toBe(1);

    fixture.componentRef.setInput('tagRows', null);
    await fixture.whenStable();

    expect(hidden()).toBe(0);
  });
});
