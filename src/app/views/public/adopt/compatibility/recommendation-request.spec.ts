import {
  ANY,
  Answers,
  EMPTY_ANSWERS,
  hasScoringPreferences,
  toRecommendationRequest,
  requestedCompatibility,
} from './recommendation-request';

const INDIFFERENT: Answers = {
  age: [ANY],
  gender: [ANY],
  cats: [ANY],
  dogs: [ANY],
  children: [ANY],
  characteristics: [ANY],
  activity: [ANY],
};

describe('toRecommendationRequest', () => {
  it('converts every answer', () => {
    expect(
      toRecommendationRequest({
        age: ['young'],
        gender: ['female'],
        cats: ['yes'],
        dogs: ['yes'],
        children: ['yes'],
        characteristics: ['affectionate', 'playful'],
        activity: ['low'],
      }),
    ).toEqual({
      age: 'young',
      gender: 'female',
      needsCats: true,
      needsDogs: true,
      needsChildren: true,
      characteristics: ['affectionate', 'playful'],
      activityLevel: 'low',
    });
  });

  it('omits indifferent and unanswered fields', () => {
    expect(toRecommendationRequest(INDIFFERENT)).toStrictEqual({});
    expect(toRecommendationRequest(EMPTY_ANSWERS)).toStrictEqual({});
  });

  it('does not count compatibility as a scoring preference', () => {
    const request = toRecommendationRequest({ ...INDIFFERENT, dogs: ['yes'] });

    expect(request).toStrictEqual({ needsDogs: true });
    expect(hasScoringPreferences(request)).toBe(false);
  });

  it.each([
    { age: ['senior'] },
    { gender: ['male'] },
    { characteristics: ['shy'] },
    { activity: ['high'] },
  ])('counts %o as a scoring preference', (answer) => {
    const request = toRecommendationRequest({ ...INDIFFERENT, ...answer });

    expect(hasScoringPreferences(request)).toBe(true);
  });

  it('reads the requested compatibilities from the answers', () => {
    const answers = { ...EMPTY_ANSWERS, cats: ['yes'], dogs: ['any'], children: ['yes'] };

    expect(requestedCompatibility(answers)).toEqual(['cats', 'children']);
  });
});
