import { toCatPhoto, variantWidths } from '../cats/cat-photo';
import { PublicCatDetail } from '../cats/public-cats.service';

const TARGET_WIDTH = 960;

export function catOgImage({ images }: Pick<PublicCatDetail, 'images'>): string | undefined {
  const photo = images[0];
  if (!photo) {
    return undefined;
  }
  const { src, variants } = toCatPhoto(photo);
  if (!variants) {
    return src;
  }
  const width = variantWidths(variants.width)
    .filter((item) => item <= TARGET_WIDTH)
    .at(-1)!;
  return `${variants.base}-${width}.jpg`;
}
