import { PublicCatDetail } from '../cats/public-cats.service';
import { withArticle } from '../text/name-article';

export function catSeoDescription(
  cat: Pick<PublicCatDetail, 'name' | 'gender' | 'ageLabel'>,
): string {
  const noun = cat.gender === 'female' ? 'una gata' : 'un gat';
  const age = cat.ageLabel ? ` (${cat.ageLabel})` : '';
  return `Coneix ${withArticle(cat.name, cat.gender)}, ${noun} en adopció a Sa Gatonera, a Blanes${age}.`;
}
