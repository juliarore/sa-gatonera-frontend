import { COMPATIBILITY_TAG_LABELS } from './cat.constants';
import { CatCharacteristic, Compatibility } from './cat.models';

type CatTagFields = Record<keyof typeof COMPATIBILITY_TAG_LABELS, Compatibility | null> & {
  characteristics: readonly Pick<CatCharacteristic, 'label'>[];
};

export function catTags(cat: CatTagFields): string[] {
  const compatibility = (
    Object.keys(COMPATIBILITY_TAG_LABELS) as (keyof typeof COMPATIBILITY_TAG_LABELS)[]
  )
    .filter((field) => cat[field] === 'yes')
    .map((field) => COMPATIBILITY_TAG_LABELS[field]);
  return [...compatibility, ...cat.characteristics.map(({ label }) => label)];
}
