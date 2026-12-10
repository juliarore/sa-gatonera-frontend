import { COMPATIBILITY_TAG_LABELS } from './cat.constants';
import { CatCharacteristic, Compatibility } from './cat.models';

type CatTagFields = Record<keyof typeof COMPATIBILITY_TAG_LABELS, Compatibility | null> & {
  characteristics: readonly CatCharacteristic[];
};

export interface MatchedTags {
  characteristics?: readonly string[];
  extra?: readonly string[];
}

export function catTags(cat: CatTagFields, matched: MatchedTags = {}): string[] {
  const compatibility = (
    Object.keys(COMPATIBILITY_TAG_LABELS) as (keyof typeof COMPATIBILITY_TAG_LABELS)[]
  )
    .filter((field) => cat[field] === 'yes')
    .map((field) => COMPATIBILITY_TAG_LABELS[field]);
  const isMatched = ({ code }: CatCharacteristic) => !!matched.characteristics?.includes(code);

  return [
    ...compatibility,
    ...cat.characteristics.filter(isMatched).map(({ label }) => label),
    ...(matched.extra ?? []),
    ...cat.characteristics.filter((item) => !isMatched(item)).map(({ label }) => label),
  ];
}
