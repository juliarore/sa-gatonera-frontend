import { CATALOG_PATH, CONTACT_PATH } from '../../../../shared/navigation/routes';

export const CONDITIONS_LINKS = {
  catalog: CATALOG_PATH,
  contact: CONTACT_PATH,
} as const;

export const CONDITIONS_PHOTO_SIZES = '(width >= 1024px) 628px, calc(100vw - 48px)';

export const CONDITIONS_IMAGES = {
  hero: {
    src: 'images/adopt/conditions/condicions-capcalera',
    alt: '',
    widths: [960, 1440, 1920, 2172],
    width: 2172,
    height: 724,
  },
  care: {
    src: 'images/adopt/conditions/condicions-inclou',
    alt: "Dos gatets blancs amb taques ratllades, asseguts sobre una tovallola rosa, miren a la càmera al costat d'un bol de pinso.",
    widths: [640, 960, 1474],
    width: 1474,
    height: 1067,
    position: 'center top',
  },
  arrival: {
    src: 'images/adopt/conditions/condicions-cost',
    alt: "Un gat negre d'ulls clars descansa a la vora d'una finestra, mirant a la càmera, amb una paret de maó al fons.",
    widths: [640, 960, 1440, 1536],
    width: 1536,
    height: 2048,
    position: 'center 33%',
  },
  followUp: {
    src: 'images/adopt/conditions/condicions-despres',
    alt: "Un gatet blanc i taronja, amb les orelles rosades i els ulls clars, mira cap amunt entre els plecs d'una tela grisa.",
    widths: [640, 960, 1440, 1600],
    width: 1600,
    height: 736,
    position: '60% center',
  },
} as const;
