import { withPreposition } from './catalan-preposition';

describe('withPreposition', () => {
  it.each(['Ona', 'Hug', 'Anna', 'Àlex'])('elides before a vowel or a silent h: %s', (name) => {
    expect(withPreposition(name)).toBe(`d'${name}`);
  });

  it.each(['Bruna', 'Jaume', 'Iolanda', 'Hiena'])('keeps "de" before %s', (name) => {
    expect(withPreposition(name)).toBe(`de ${name}`);
  });
});
