import { photoOfWidth, NEW_PHOTO_BASE, OLD_PHOTO } from '../cats/cat-photo.testing';
import { imageUrl } from '../cats/image-url';
import { catOgImage } from './cat-og-image';

describe('catOgImage', () => {
  const base = imageUrl(NEW_PHOTO_BASE);

  it.each([
    [1600, 960],
    [1000, 960],
    [960, 960],
    [480, 480],
  ])('uses the JPG variant largest not over 960 for a %ipx original', (width, expected) => {
    expect(catOgImage({ images: [photoOfWidth(width)] })).toBe(`${base}-${expected}.jpg`);
  });

  it('uses the 768px variant for a 768px original', () => {
    expect(catOgImage({ images: [photoOfWidth(768)] })).toBe(`${base}-768.jpg`);
  });

  it('uses the only variant of an original under 480px', () => {
    expect(catOgImage({ images: [photoOfWidth(300)] })).toBe(`${base}-300.jpg`);
  });

  it('uses the main photo, never a WebP', () => {
    const image = catOgImage({ images: [photoOfWidth(1600), photoOfWidth(500)] });

    expect(image).toMatch(/-960\.jpg$/);
    expect(image).not.toContain('webp');
  });

  it('uses the image URL of an old photo', () => {
    expect(catOgImage({ images: [OLD_PHOTO] })).toBe(imageUrl(OLD_PHOTO.url));
  });

  it('has no image without photos', () => {
    expect(catOgImage({ images: [] })).toBeUndefined();
  });
});
