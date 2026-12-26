import { PublicCatDetail } from '../cats/public-cats.service';

const MAX_LENGTH = 155;

export function catSeoDescription(
  cat: Pick<PublicCatDetail, 'name' | 'gender' | 'ageLabel' | 'story'>,
): string {
  const noun = cat.gender === 'female' ? 'una gata' : 'un gat';
  const intro = `Coneix ${cat.name}, ${noun} en adopció a Sa Gatonera, a Blanes (${cat.ageLabel}).`;
  const story = cat.story.trim().replace(/\s+/g, ' ');
  const full = story ? `${intro} ${story}` : intro;
  if (full.length <= MAX_LENGTH) {
    return full;
  }
  const head = full.slice(0, MAX_LENGTH - 1);
  const words = full[MAX_LENGTH - 1] === ' ' ? head : head.slice(0, head.lastIndexOf(' '));
  return `${words.trimEnd()}…`;
}
