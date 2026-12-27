import { CATALOG_PATH } from '../../../../shared/navigation/routes';
import { CONTACT_EMAIL } from '../../../../shared/site/site-links.constants';

export const PROCESS_LINKS = {
  catalog: CATALOG_PATH,
  email: `mailto:${CONTACT_EMAIL}`,
} as const;

export const PROCESS_IMAGES = {
  hero: {
    src: 'images/adopt/process/proces-capcalera',
    alt: '',
    widths: [960, 1440, 1774],
    width: 1774,
    height: 887,
  },
} as const;
