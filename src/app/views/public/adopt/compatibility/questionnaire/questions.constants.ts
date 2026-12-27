import {
  ACTIVITY_LEVEL_NAMES,
  AGE_GROUP_OPTIONS,
  COMPATIBILITY_LABELS,
  GENDER_LABELS,
} from '../../../../../shared/cats/cat.constants';
import { ANY, QuestionKey } from '../recommendation-request';

export interface Option {
  value: string;
  label: string;
}

interface Question {
  key: QuestionKey;
  title: string;
  multiple?: boolean;
  options: readonly Option[];
}

const ANY_OPTION: Option = { value: ANY, label: "M'és indiferent" };

const toOptions = (labels: Record<string, string>): Option[] => [
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
  ANY_OPTION,
];

const compatibility = (key: QuestionKey, target: string): Question => ({
  key,
  title: `És important per a tu que el gat sigui compatible amb ${target}?`,
  options: [{ value: 'yes', label: COMPATIBILITY_LABELS.yes }, ANY_OPTION],
});

export const QUESTIONS: readonly Question[] = [
  {
    key: 'age',
    title: 'Quina edat prefereixes que tingui el gat?',
    options: [...AGE_GROUP_OPTIONS, ANY_OPTION],
  },
  { key: 'gender', title: 'Quin sexe prefereixes?', options: toOptions(GENDER_LABELS) },
  compatibility('cats', 'altres gats'),
  compatibility('dogs', 'gossos'),
  compatibility('children', 'infants'),
  {
    key: 'characteristics',
    title: "Quines característiques t'agradaria que tingués el gat?",
    multiple: true,
    options: [ANY_OPTION],
  },
  {
    key: 'activity',
    title: "Quin nivell d'activitat prefereixes?",
    options: toOptions(ACTIVITY_LEVEL_NAMES),
  },
];
