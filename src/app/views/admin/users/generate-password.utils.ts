export const GENERATED_PASSWORD_LENGTH = 16;

const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const ALPHABET = UPPERCASE + LOWERCASE + DIGITS;
const UNBIASED_LIMIT = 256 - (256 % ALPHABET.length);

function randomCharacter(): string {
  const byte = new Uint8Array(1);
  do {
    crypto.getRandomValues(byte);
  } while (byte[0] >= UNBIASED_LIMIT);
  return ALPHABET[byte[0] % ALPHABET.length];
}

export function generatePassword(): string {
  let password: string;
  do {
    password = Array.from({ length: GENERATED_PASSWORD_LENGTH }, randomCharacter).join('');
  } while (
    ![UPPERCASE, LOWERCASE, DIGITS].every((set) =>
      Array.from(password).some((character) => set.includes(character)),
    )
  );
  return password;
}
