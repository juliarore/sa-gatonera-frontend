import { CatRecommendation, PublicCat } from '../../../../../shared/cats/public-cats.service';
import { EMPTY_ANSWERS } from '../recommendation-request';
import { rotateCards, toCatalogCards, toRecommendationCards } from './result-cards';

const cat = {
  slug: 'mia',
  name: 'Mia',
  gender: 'female',
  coverImageUrl: null,
  characteristics: [
    { id: '1', code: 'affectionate', label: 'Carinyosa' },
    { id: '2', code: 'docile', label: 'Dòcil' },
  ],
} as unknown as PublicCat;

const recommendation = (score: number, reasons: CatRecommendation['reasons'] = []) => ({
  cat,
  pairedCat: null,
  score,
  reasons,
});

describe('result cards', () => {
  it('turns reasons into tags: compatibility, matched characteristics, activity and the rest', () => {
    const item = {
      ...recommendation(90, [
        { code: 'age' },
        { code: 'characteristics', characteristics: ['docile', 'unknown'] },
        { code: 'activity' },
        { code: 'compatibility', with: ['cats', 'children'] },
      ]),
      cat: { ...cat, compatibleWithCats: 'yes', compatibleWithChildren: 'yes' } as PublicCat,
    };

    const [card] = toRecommendationCards([item], { ...EMPTY_ANSWERS, activity: ['low'] });

    expect(card.tags).toEqual([
      'Compatible amb gats',
      'Compatible amb infants',
      'Dòcil',
      'Tranquil·la',
      'Carinyosa',
    ]);
  });

  it('uses the masculine form of the activity tag for male cats', () => {
    const reasons = [{ code: 'activity' as const }];
    const male = { ...recommendation(90, reasons), cat: { ...cat, gender: 'male' } as PublicCat };
    const answers = { ...EMPTY_ANSWERS, activity: ['high'] };

    expect(toRecommendationCards([male], answers)[0].tags).toContain('Actiu');
    expect(toRecommendationCards([recommendation(90, reasons)], answers)[0].tags).toContain(
      'Activa',
    );
  });

  it('shows no activity tag when the level is normal', () => {
    const item = recommendation(90, [{ code: 'activity' }]);
    const [card] = toRecommendationCards([item], { ...EMPTY_ANSWERS, activity: ['medium'] });

    expect(card.tags).toEqual(['Carinyosa', 'Dòcil']);
  });

  it('orders cards by score keeping the API order on ties', () => {
    const items = [recommendation(50), recommendation(90), { ...recommendation(50), score: 50 }];
    const cards = toRecommendationCards(items, EMPTY_ANSWERS);

    expect(cards.map(({ score }) => score)).toEqual([90, 50, 50]);
  });

  it('orders tags: every compatibility, matched characteristics, then the rest', () => {
    const item = {
      ...recommendation(90, [{ code: 'characteristics', characteristics: ['docile'] }]),
      cat: {
        ...cat,
        compatibleWithCats: 'yes',
        compatibleWithDogs: 'yes',
        compatibleWithChildren: 'yes',
      } as PublicCat,
    };
    const [card] = toRecommendationCards([item], EMPTY_ANSWERS);

    expect(card.tags).toEqual([
      'Compatible amb gats',
      'Compatible amb gossos',
      'Compatible amb infants',
      'Dòcil',
      'Carinyosa',
    ]);
  });

  it('lists compatibilities first on catalog cards', () => {
    const cats = [{ ...cat, compatibleWithCats: 'yes', compatibleWithDogs: 'yes' } as PublicCat];
    const [card] = toCatalogCards(cats);

    expect(card.score).toBeNull();
    expect(card.tags).toEqual([
      'Compatible amb gats',
      'Compatible amb gossos',
      'Carinyosa',
      'Dòcil',
    ]);
  });

  it('leaves the joint adoption badge to cards without the partner block', () => {
    const joint = { ...cat, hasJointAdoption: true } as PublicCat;

    expect(toCatalogCards([joint])[0].showJointBadge).toBe(true);
    const item = { ...recommendation(80), cat: joint };
    const pairedCat = { slug: 'leo' } as CatRecommendation['pairedCat'];

    expect(toRecommendationCards([item], EMPTY_ANSWERS)[0].showJointBadge).toBe(true);
    expect(toRecommendationCards([{ ...item, pairedCat }], EMPTY_ANSWERS)[0].showJointBadge).toBe(
      false,
    );
  });

  it('rotates every card towards the chosen side', () => {
    expect(rotateCards([0, 1, 2], 'right')).toEqual([2, 0, 1]);
    expect(rotateCards([0, 1, 2], 'left')).toEqual([1, 2, 0]);
  });

  it('swaps the two cards when there are only two', () => {
    expect(rotateCards([0, 1], 'left')).toEqual([1, 0]);
    expect(rotateCards([0, 1], 'right')).toEqual([1, 0]);
  });
});
