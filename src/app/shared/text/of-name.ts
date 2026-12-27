const ELIDES = /^h?(?![iu][aeoàèéòó])[aeiouàèéíïòóúü]/i;

export function ofName(name: string): string {
  return ELIDES.test(name) ? `d'${name}` : `de ${name}`;
}
