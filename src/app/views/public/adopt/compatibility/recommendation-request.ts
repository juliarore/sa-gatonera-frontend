import { CatRecommendationsRequest } from '../../../../shared/cats/public-cats.service';
import {
  ActivityLevel,
  AgeGroup,
  CatGender,
  CompatibleWith,
} from '../../../../shared/cats/cat.models';

export const ANY = 'any';

export type QuestionKey =
  'age' | 'gender' | 'cats' | 'dogs' | 'children' | 'characteristics' | 'activity';

export type Answers = Record<QuestionKey, readonly string[]>;

export const EMPTY_ANSWERS: Answers = {
  age: [],
  gender: [],
  cats: [],
  dogs: [],
  children: [],
  characteristics: [],
  activity: [],
};

export function toRecommendationRequest(answers: Answers): CatRecommendationsRequest {
  const value = (key: QuestionKey) => answers[key].find((item) => item !== ANY);
  const age = value('age') as AgeGroup | undefined;
  const gender = value('gender') as CatGender | undefined;
  const activityLevel = value('activity') as ActivityLevel | undefined;
  const characteristics = answers.characteristics.filter((item) => item !== ANY);

  return {
    ...(age && { age }),
    ...(gender && { gender }),
    ...(value('cats') && { needsCats: true }),
    ...(value('dogs') && { needsDogs: true }),
    ...(value('children') && { needsChildren: true }),
    ...(characteristics.length && { characteristics }),
    ...(activityLevel && { activityLevel }),
  };
}

export function hasScoringPreferences(request: CatRecommendationsRequest): boolean {
  const { age, gender, characteristics, activityLevel } = request;
  return !!(age || gender || characteristics || activityLevel);
}

export function requestedCompatibility(answers: Answers): CompatibleWith[] {
  const { needsCats, needsDogs, needsChildren } = toRecommendationRequest(answers);
  const requested: [CompatibleWith, boolean | undefined][] = [
    ['cats', needsCats],
    ['dogs', needsDogs],
    ['children', needsChildren],
  ];
  return requested.filter(([, needed]) => needed).map(([target]) => target);
}
