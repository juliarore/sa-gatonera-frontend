import { imageUrl } from './image-url';

const VARIANT_WIDTHS = [480, 960, 1272];
const MAX_VARIANT_WIDTH = VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];

export const THUMBNAIL_WIDTHS = [VARIANT_WIDTHS[0]];

interface CatPhotoVariants {
  base: string;
  widths: number[];
  width: number;
  height: number;
}

export interface CatPhotoSource {
  url: string;
  alt: string;
  imageBase: string | null;
  width: number | null;
  height: number | null;
}

export interface CatPhoto {
  src: string;
  alt: string;
  variants: CatPhotoVariants | null;
}

export function variantWidths(width: number): number[] {
  const largest = Math.min(width, MAX_VARIANT_WIDTH);
  return [...VARIANT_WIDTHS.filter((item) => item < largest), largest];
}

export function toCatPhoto({ url, alt, imageBase, width, height }: CatPhotoSource): CatPhoto {
  return {
    src: imageUrl(url),
    alt,
    variants:
      imageBase && width && height
        ? { base: imageUrl(imageBase), widths: variantWidths(width), width, height }
        : null,
  };
}
