import { TestBed } from '@angular/core/testing';
import { ResponsiveImage } from './responsive-image';

describe('ResponsiveImage', () => {
  async function create(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(ResponsiveImage);
    const all = {
      src: '/img/hero',
      alt: 'Hero',
      width: 1920,
      height: 1080,
      widths: [480, 960],
      ...inputs,
    };
    Object.entries(all).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const types = Array.from(element.querySelectorAll('source'), (source) => source.type);
    return { element, types };
  }

  it('offers AVIF, WebP and JPG by default', async () => {
    const { types } = await create({});

    expect(types).toEqual(['image/avif', 'image/webp']);
  });

  it('can leave AVIF out', async () => {
    const { element, types } = await create({ avif: false, widths: [480, 960] });
    const img = element.querySelector('img')!;

    expect(types).toEqual(['image/webp']);
    expect(element.querySelector('source')!.getAttribute('srcset')).toBe(
      '/img/hero-480.webp 480w, /img/hero-960.webp 960w',
    );
    expect(img.getAttribute('srcset')).toBe('/img/hero-480.jpg 480w, /img/hero-960.jpg 960w');
    expect(img.getAttribute('src')).toBe('/img/hero-960.jpg');
  });
});
