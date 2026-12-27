import { imageUrl } from './image-url';
import { toCatCardImage } from './cat-cover-photo';
import { toCatPhoto } from './cat-photo';
import { NEW_PHOTO, NEW_PHOTO_BASE, OLD_PHOTO, photoOfWidth } from './cat-photo.testing';
import { PublicCat } from './public-cats.service';

describe('toCatPhoto', () => {
  it('describes the variants of a new photo with the size from the API', () => {
    expect(toCatPhoto(NEW_PHOTO)).toEqual({
      src: imageUrl(NEW_PHOTO.url),
      alt: 'Nala',
      variants: {
        base: imageUrl(NEW_PHOTO_BASE),
        widths: [480, 960, 1272],
        width: 1600,
        height: 1000,
      },
    });
  });

  it.each([
    [300, [300]],
    [480, [480]],
    [768, [480, 768]],
    [960, [480, 960]],
    [1000, [480, 960, 1000]],
    [1272, [480, 960, 1272]],
    [1376, [480, 960, 1272]],
    [4000, [480, 960, 1272]],
  ])('asks for the variants the backend made for a %ipx original', (width, widths) => {
    const photo = toCatPhoto(photoOfWidth(width));

    expect(photo.variants?.widths).toEqual(widths);
    expect(photo.variants?.width).toBe(width);
  });

  it('has no variants for an old photo', () => {
    expect(toCatPhoto(OLD_PHOTO)).toEqual({
      src: imageUrl(OLD_PHOTO.url),
      alt: 'Nala',
      variants: null,
    });
  });
});

describe('toCatCardImage', () => {
  const cat = {
    name: 'Nala',
    coverImageUrl: NEW_PHOTO.url,
    coverImageAlt: null,
    coverImageBase: NEW_PHOTO.imageBase,
    coverImageWidth: 1600,
    coverImageHeight: 1000,
  } as PublicCat;

  it('builds the cover from the cover fields', () => {
    const image = toCatCardImage(cat);

    expect(image?.alt).toBe('Foto de Nala');
    expect(image?.variants?.widths).toEqual([480, 960, 1272]);
  });

  it('falls back to the original file for an old cover', () => {
    const old = { ...cat, coverImageBase: null, coverImageWidth: null, coverImageHeight: null };

    expect(toCatCardImage(old)?.variants).toBeNull();
  });

  it('has no image without a cover', () => {
    expect(toCatCardImage({ ...cat, coverImageUrl: null })).toBeNull();
  });
});
