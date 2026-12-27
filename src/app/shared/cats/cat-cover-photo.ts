import { CatPhoto, toCatPhoto } from './cat-photo';
import { PublicCat, PublicPairedCat } from './public-cats.service';
import { withPreposition } from '../text/catalan-preposition';

export function toCoverPhoto(cat: PublicPairedCat, alt: string): CatPhoto | null {
  return cat.coverImageUrl
    ? toCatPhoto({
        url: cat.coverImageUrl,
        alt,
        imageBase: cat.coverImageBase,
        width: cat.coverImageWidth,
        height: cat.coverImageHeight,
      })
    : null;
}

export function toCatCardImage(cat: PublicCat): CatPhoto | null {
  return toCoverPhoto(cat, cat.coverImageAlt || `Foto ${withPreposition(cat.name)}`);
}
