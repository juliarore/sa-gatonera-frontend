import { ActivityLevel, AgeGroup, CatGender, Compatibility, CompatibleWith } from './cat.models';

export const GENDER_LABELS: Record<CatGender, string> = {
  male: 'Mascle',
  female: 'Femella',
};

export const AGE_GROUPS: Record<AgeGroup, { label: string; range: string }> = {
  kitten: { label: 'Cadell', range: "menys d'1 any" },
  young: { label: 'Jove', range: "d'1 a 2 anys" },
  adult: { label: 'Adult', range: 'de 2 a 7 anys' },
  senior: { label: 'Sènior', range: '7 anys o més' },
};

export const AGE_GROUP_OPTIONS = (
  Object.entries(AGE_GROUPS) as [AgeGroup, { label: string; range: string }][]
).map(([value, { label, range }]) => ({ value, label: `${label} (${range})` }));

export const COMPATIBLE_WITH_LABELS: Record<CompatibleWith, string> = {
  cats: 'Gats',
  dogs: 'Gossos',
  children: 'Infants',
};

const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, Record<CatGender, string>> = {
  low: { male: 'Tranquil', female: 'Tranquil·la' },
  medium: { male: 'Normal', female: 'Normal' },
  high: { male: 'Actiu', female: 'Activa' },
};

export const ACTIVITY_LEVEL_NAMES: Record<ActivityLevel, string> = {
  low: ACTIVITY_LEVEL_LABELS.low.male,
  medium: ACTIVITY_LEVEL_LABELS.medium.male,
  high: ACTIVITY_LEVEL_LABELS.high.male,
};

export function activityTag(level: ActivityLevel, gender: CatGender): string | null {
  return level === 'medium' ? null : ACTIVITY_LEVEL_LABELS[level][gender];
}

export const URGENT_LABEL = 'Urgent';

export const JOINT_ADOPTION_LABEL = 'Adopció conjunta';

export const COMPATIBILITY_LABELS: Record<Compatibility, string> = {
  yes: 'Sí',
  no: 'No',
  unknown: 'Es desconeix',
};

export const COMPATIBILITY_TAG_LABELS = {
  compatibleWithCats: 'Compatible amb gats',
  compatibleWithDogs: 'Compatible amb gossos',
  compatibleWithChildren: 'Compatible amb infants',
} as const;

export const CATALOG_INTRO =
  "Descobreix els gats que busquen una família. Cadascun té la seva història i tots mereixen l'oportunitat de trobar una llar on sentir-se estimats.";
export const ALL_CATS_LABEL = 'Veure tots els gats en adopció';
