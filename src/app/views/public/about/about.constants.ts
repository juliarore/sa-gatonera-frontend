import { CONTACT_REASON_PARAM } from '../../../shared/contact/contact-request.models';
import {
  CATALOG_PATH,
  COLLABORATE_PATH,
  CONTACT_FORM_ANCHOR,
  CONTACT_PATH,
} from '../../../shared/navigation/routes';

export const ABOUT_STATS = {
  founded: 2016,
  colonies: 87,
  cats: 1000,
} as const;

export const ABOUT_LINKS = {
  volunteer: { path: COLLABORATE_PATH, fragment: 'voluntariat' },
  foster: {
    path: CONTACT_PATH,
    queryParams: { [CONTACT_REASON_PARAM]: 'foster' },
    fragment: CONTACT_FORM_ANCHOR,
  },
  catalog: CATALOG_PATH,
  contact: CONTACT_PATH,
} as const;

export const ABOUT_VIDEO = {
  id: 'Dm8sfApsP9U',
  play: 'Reproduir el vídeo',
} as const;

export const ABOUT_IMAGES = {
  hero: {
    src: 'images/about/hero/sobre-nosaltres-capcalera-gats',
    alt: '',
    widths: [960, 1440, 1920, 2172],
    width: 2172,
    height: 724,
  },
  video: {
    src: 'images/about/video/sobre-nosaltres-video-portada',
    alt: '',
    widths: [640, 960, 1440, 2000],
    width: 2000,
    height: 1127,
  },
  colonies: {
    src: 'images/about/care/sobre-nosaltres-gestio-colonies',
    alt: "Una voluntària prepara el menjar per a un grup de gats d'una colònia.",
    widths: [640, 960, 1440, 1920],
    width: 1920,
    height: 1079,
  },
  care: {
    src: 'images/about/care/sobre-nosaltres-atencio-animals',
    alt: "Un gat menja d'un plat entre plantes.",
    widths: [640, 960, 1440, 1920],
    width: 1920,
    height: 1080,
  },
  adoption: {
    src: 'images/about/care/sobre-nosaltres-adopcions-responsables',
    alt: "Dos gats joves d'ulls blaus, un de blanc i un de gris clar ratllat, descansen de costat.",
    widths: [640, 921],
    width: 921,
    height: 784,
  },
} as const;
