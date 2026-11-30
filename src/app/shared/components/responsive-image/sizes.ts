import { BELOW_NAV_QUERY, DESKTOP_QUERY } from '../../navigation/breakpoints';

const MOBILE_IMAGE_SIZE = 'calc(100vw - 48px)';

export const SPLIT_IMAGE_SIZES = `${DESKTOP_QUERY} min(656px, 50vw - 64px), ${MOBILE_IMAGE_SIZE}`;

export const ASIDE_IMAGE_SIZES = `${BELOW_NAV_QUERY} ${MOBILE_IMAGE_SIZE}, 40vw`;
