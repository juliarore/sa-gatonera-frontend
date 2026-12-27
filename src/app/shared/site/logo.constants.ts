import { BELOW_NAV_QUERY, ULTRAWIDE_QUERY } from '../navigation/breakpoints';

const LOGO_WIDTHS = [192, 384, 576];
const LOGO_BASE = 'images/logos/logo-sa-gatonera-horizontal';

const LARGEST = LOGO_WIDTHS[LOGO_WIDTHS.length - 1];
const SRCSET = LOGO_WIDTHS.map((width) => `${LOGO_BASE}-${width}.png ${width}w`).join(', ');
const LOGO = {
  src: `${LOGO_BASE}-${LARGEST}.png`,
  srcset: SRCSET,
  width: LARGEST,
  height: LARGEST / 3,
};

export const HEADER_LOGO = {
  ...LOGO,
  sizes: `${ULTRAWIDE_QUERY} 192px, ${BELOW_NAV_QUERY} 132px, 168px`,
};
export const FOOTER_LOGO = { ...LOGO, sizes: `${BELOW_NAV_QUERY} 168px, 192px` };
export const LOGO_HOME_ALT = 'Sa Gatonera Blanes, inici';
