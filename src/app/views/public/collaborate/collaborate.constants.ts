import {
  CONTACT_REASON_PARAM,
  ContactSubject,
} from '../../../shared/contact/contact-request.models';

const contactReason = (reason: ContactSubject) => ({ [CONTACT_REASON_PARAM]: reason });

export const COLLABORATE_CONTACT_PARAMS = {
  donation: contactReason('collaboration'),
  volunteering: contactReason('volunteering'),
  membership: contactReason('membership'),
} as const;

export const COLLABORATE_IMAGES = {
  hero: {
    src: 'images/collaborate/hero/collabora-capcalera-gatets',
    alt: '',
    widths: [960, 1440, 1920, 2172],
    width: 2172,
    height: 724,
  },
  colonies: {
    src: 'images/about/care/sobre-nosaltres-gestio-colonies',
    alt: "Una voluntària prepara el menjar per a un grup de gats d'una colònia.",
    widths: [640, 960, 1440],
    width: 1440,
    height: 809,
  },
  rescue: {
    src: 'images/about/care/sobre-nosaltres-atencio-animals',
    alt: "Un gat menja d'un plat entre plantes.",
    widths: [640, 960, 1440],
    width: 1440,
    height: 810,
  },
  foster: {
    src: 'images/collaborate/volunteering/collabora-acollida',
    alt: 'Un gatet tricolor estirat sobre una tela grisa, mirant a la càmera, amb una joguina blava al costat.',
    widths: [640, 960, 1103],
    width: 1103,
    height: 736,
  },
  kittens: {
    src: 'images/collaborate/volunteering/collabora-cadells',
    alt: 'Una gata siamesa alleta quatre cries de color crema sobre una tovallola blanca.',
    widths: [640, 960, 1440],
    width: 1440,
    height: 812,
  },
  membership: {
    src: 'images/about/care/sobre-nosaltres-adopcions-responsables',
    alt: "Dos gats joves d'ulls blaus, un de blanc i un de gris clar ratllat, descansen de costat.",
    widths: [640, 921],
    width: 921,
    height: 784,
  },
} as const;
