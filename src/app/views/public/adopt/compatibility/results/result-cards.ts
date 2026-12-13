import { toCatCardImage } from '../../../../../shared/cats/cat-card-image';
import { activityTag } from '../../../../../shared/cats/cat.constants';
import { ActivityLevel } from '../../../../../shared/cats/cat.models';
import {
  CatRecommendation,
  PublicCat,
  PublicPairedCat,
} from '../../../../../shared/cats/public-cats.service';
import { catTags, MatchedTags } from '../../../../../shared/cats/cat-tags';
import { CATALOG_PATH } from '../../../../../shared/navigation/routes';
import { Answers, toRecommendationRequest } from '../recommendation-request';

export interface ResultCard {
  cat: PublicCat;
  image: ReturnType<typeof toCatCardImage>;
  link: string[];
  score: number | null;
  tags: string[];
  showJointBadge: boolean;
  pairedCat: PublicPairedCat | null;
}

function toResultCard(cat: PublicCat, matched: MatchedTags = {}): ResultCard {
  return {
    cat,
    image: toCatCardImage(cat),
    link: [CATALOG_PATH, cat.slug],
    score: null,
    tags: catTags(cat, matched),
    showJointBadge: cat.hasJointAdoption,
    pairedCat: null,
  };
}

export function matchedTags({ cat, reasons }: CatRecommendation, answers: Answers): MatchedTags {
  const reason = (code: string) => reasons.find((item) => item.code === code);
  const activity = toRecommendationRequest(answers).activityLevel as ActivityLevel | undefined;
  const activityLabel = reason('activity') && activity ? activityTag(activity, cat.gender) : null;

  return {
    characteristics: reason('characteristics')?.characteristics ?? [],
    extra: activityLabel ? [activityLabel] : [],
  };
}

export function toRecommendationCards(
  items: readonly CatRecommendation[],
  answers: Answers,
): ResultCard[] {
  return [...items]
    .sort((a, b) => b.score - a.score)
    .map((item) => ({
      ...toResultCard(item.cat, matchedTags(item, answers)),
      score: item.score,
      showJointBadge: !item.pairedCat && item.cat.hasJointAdoption,
      pairedCat: item.pairedCat,
    }));
}

export function toCatalogCards(cats: readonly PublicCat[]): ResultCard[] {
  return cats.map((cat) => toResultCard(cat));
}

export function rotateCards(order: readonly number[], side: 'left' | 'right'): number[] {
  const steps = side === 'right' ? -1 : 1;
  return [...order.slice(steps), ...order.slice(0, steps)];
}
