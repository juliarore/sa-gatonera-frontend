import { CatGender } from '../cats/cat.models';
import { withArticle } from './name-article';

describe('withArticle', () => {
  it.each(['Aina', 'Òscar', 'Èlia', 'Iris', 'Úrsula', 'Hug', 'Hiena', 'oliva'])(
    'uses "l\'" for both genders before a vowel or h: %s',
    (name) => {
      expect(withArticle(name, 'male')).toBe(`l'${name}`);
      expect(withArticle(name, 'female')).toBe(`l'${name}`);
    },
  );

  it.each(['Rayo', 'Dana', 'Çesc'])('uses "en" or "la" before a consonant: %s', (name) => {
    expect(withArticle(name, 'male')).toBe(`en ${name}`);
    expect(withArticle(name, 'female')).toBe(`la ${name}`);
  });

  it('uses "en" without gender', () => {
    expect(withArticle('Rayo', undefined as unknown as CatGender)).toBe('en Rayo');
  });
});
