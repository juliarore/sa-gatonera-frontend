import { ofName } from './of-name';

describe('ofName', () => {
  it.each(['Ona', 'Hug', 'Anna', 'Àlex'])('elides before a vowel or a silent h: %s', (name) => {
    expect(ofName(name)).toBe(`d'${name}`);
  });

  it.each(['Bruna', 'Jaume', 'Iolanda', 'Hiena'])('keeps "de" before %s', (name) => {
    expect(ofName(name)).toBe(`de ${name}`);
  });
});
