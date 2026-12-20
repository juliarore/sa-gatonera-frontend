import { imageUrl } from './image-url';
import { CatPhotoSource } from './cat-photo';

export const NEW_PHOTO_BASE = '/uploads/cats/nala-ab12cd';

export const NEW_PHOTO: CatPhotoSource = {
  url: `${NEW_PHOTO_BASE}-1272.jpg`,
  alt: 'Nala',
  imageBase: NEW_PHOTO_BASE,
  width: 1600,
  height: 1000,
};

export const photoOfWidth = (
  width: number,
  height = Math.round(width * 0.625),
): CatPhotoSource => ({
  ...NEW_PHOTO,
  width,
  height,
});

export const OLD_PHOTO: CatPhotoSource = {
  url: '/uploads/cats/nala-old.jpeg',
  alt: 'Nala',
  imageBase: null,
  width: null,
  height: null,
};

export function variantSrcset(
  base: string,
  format: 'webp' | 'jpg',
  widths: readonly number[] = [480, 960, 1272],
): string {
  return widths.map((width) => `${imageUrl(base)}-${width}.${format} ${width}w`).join(', ');
}
