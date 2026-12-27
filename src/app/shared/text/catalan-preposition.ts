const ELIDES = /^h?(?![iu][aeoàèéòó])[aeiouàèéíïòóúü]/i;

export function withPreposition(name: string): string {
  return ELIDES.test(name) ? `d'${name}` : `de ${name}`;
}
