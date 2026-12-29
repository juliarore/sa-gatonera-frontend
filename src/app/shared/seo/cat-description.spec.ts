import { CatGender } from '../cats/cat.models';
import { catSeoDescription } from './cat-description';

describe('catSeoDescription', () => {
  const sentence = (subject: string, age: string) =>
    `Coneix ${subject} en adopció a Sa Gatonera, a Blanes${age}.`;

  it.each([
    ['Rayo', 'male', 'en Rayo, un gat'],
    ['Dana', 'female', 'la Dana, una gata'],
    ['Aina', 'female', "l'Aina, una gata"],
    ['Òscar', 'male', "l'Òscar, un gat"],
    ['Hug', 'male', "l'Hug, un gat"],
    ['Hera', 'female', "l'Hera, una gata"],
  ] as const)('describes %s (%s)', (name, gender, subject) => {
    expect(catSeoDescription({ name, gender, ageLabel: '3 anys' })).toBe(
      sentence(subject, ' (3 anys)'),
    );
    expect(catSeoDescription({ name, gender, ageLabel: 'aprox. 3 anys' })).toBe(
      sentence(subject, ' (aprox. 3 anys)'),
    );
  });

  it('omits the parentheses without age', () => {
    expect(catSeoDescription({ name: 'Rayo', gender: 'male', ageLabel: '' })).toBe(
      sentence('en Rayo, un gat', ''),
    );
  });

  it('uses the masculine form without gender', () => {
    const gender = undefined as unknown as CatGender;

    expect(catSeoDescription({ name: 'Rayo', gender, ageLabel: '3 anys' })).toBe(
      sentence('en Rayo, un gat', ' (3 anys)'),
    );
  });
});
