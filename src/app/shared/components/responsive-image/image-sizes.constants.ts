import {
  BELOW_DESKTOP_QUERY,
  BELOW_NAV_QUERY,
  BELOW_TABLET_QUERY,
  BELOW_WIDE_QUERY,
  DESKTOP_QUERY,
} from '../../navigation/breakpoints';

const MOBILE_GUTTER = 24;
const MOBILE_IMAGE_SIZE = `calc(100vw - ${2 * MOBILE_GUTTER}px)`;
const DESKTOP_GUTTER = 64;
const CONTENT_MAX = 1312;
const CARD_GAP = 24;
const WIDE_CARD_GAP = 40;
const CARD_COLUMNS = 3;
const CARD_MAX_WIDTH = Math.ceil((CONTENT_MAX - (CARD_COLUMNS - 1) * WIDE_CARD_GAP) / CARD_COLUMNS);
const BELOW_CONTENT_MAX_QUERY = `(width < ${CONTENT_MAX + 2 * DESKTOP_GUTTER}px)`;

function columnWidth(columns: number, gutter: number, gap: number): string {
  return `calc((100vw - ${2 * gutter + (columns - 1) * gap}px) / ${columns})`;
}

export const SPLIT_DESKTOP_SIZE = `${DESKTOP_QUERY} min(656px, 50vw - 64px)`;

export const SPLIT_IMAGE_SIZES = `${SPLIT_DESKTOP_SIZE}, ${MOBILE_IMAGE_SIZE}`;

export const PAGE_HERO_IMAGE_SIZES = '(width >= 1100px) max(100vw, 1420px), max(100vw, 600px)';

export const ASIDE_IMAGE_SIZES = `${BELOW_NAV_QUERY} ${MOBILE_IMAGE_SIZE}, min(40vw, 530px)`;

export const CAT_CARD_IMAGE_SIZES = [
  `${BELOW_TABLET_QUERY} ${MOBILE_IMAGE_SIZE}`,
  `${BELOW_DESKTOP_QUERY} ${columnWidth(2, MOBILE_GUTTER, CARD_GAP)}`,
  `${BELOW_WIDE_QUERY} ${columnWidth(CARD_COLUMNS, DESKTOP_GUTTER, CARD_GAP)}`,
  `${BELOW_CONTENT_MAX_QUERY} ${columnWidth(CARD_COLUMNS, DESKTOP_GUTTER, WIDE_CARD_GAP)}`,
  `${CARD_MAX_WIDTH}px`,
].join(', ');

export const CAT_PHOTO_IMAGE_SIZES = `${DESKTOP_QUERY} 636px, ${MOBILE_IMAGE_SIZE}`;

export const CAT_THUMB_IMAGE_SIZES = '204px';

export const PAIRED_CAT_IMAGE_SIZES = '96px';

export const ADMIN_AVATAR_IMAGE_SIZES = '48px';

export const ADMIN_PHOTO_IMAGE_SIZES = `${BELOW_TABLET_QUERY} 88px, ${BELOW_NAV_QUERY} 400px, 260px`;
