import { CatGender } from '../cats/cat.models';

const ELIDES = /^[aeiouh]/i;

export function withArticle(name: string, gender: CatGender): string {
  if (ELIDES.test(name.normalize('NFD'))) {
    return `l'${name}`;
  }
  return gender === 'female' ? `la ${name}` : `en ${name}`;
}
