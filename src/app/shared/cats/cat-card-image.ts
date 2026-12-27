import { CatPhoto, toCatPhoto } from './cat-photo';
import { PublicCat, PublicPairedCat } from './public-cats.service';
import { ofName } from '../text/of-name';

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
  return toCoverPhoto(cat, cat.coverImageAlt || `Foto ${ofName(cat.name)}`);
}
