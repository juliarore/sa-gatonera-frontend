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
    src: 'images/collaborate/hero/collabora-capcalera',
    alt: '',
    widths: [960, 1440, 1774],
    width: 1774,
    height: 887,
  },
  colonies: {
    src: 'images/collaborate/volunteering/collabora-colonies',
    alt: "Un grup de gats mengen pinso del terra de rajoles d'una terrassa.",
    widths: [640, 718],
    width: 718,
    height: 958,
    position: 'center 34%',
  },
  rescue: {
    src: 'images/collaborate/volunteering/collabora-rescats',
    alt: 'Dos gatets molt petits, un de ratllat i un de color crema amb les orelles fosques, descansen junts sobre una manta peluda blanca.',
    widths: [640, 960, 1440, 1920],
    width: 1920,
    height: 1280,
  },
  foster: {
    src: 'images/collaborate/volunteering/collabora-acollida',
    alt: 'Una gata de tres colors, amb el cap lleugerament girat i els ulls verds, mira a la càmera sobre una manta de pèl clar.',
    widths: [640, 960, 1199],
    width: 1199,
    height: 1312,
    position: 'center 30%',
  },
  kittens: {
    src: 'images/collaborate/volunteering/collabora-cadells',
    alt: 'Una gata siamesa alleta quatre cries de color crema sobre una tovallola blanca.',
    widths: [640, 960, 1440],
    width: 1440,
    height: 812,
    position: 'right',
  },
  membership: {
    src: 'images/collaborate/membership/collabora-socis',
    alt: 'Un gatet tricolor estirat sobre una tela grisa, mirant a la càmera, amb una joguina blava al costat.',
    widths: [640, 960, 1103],
    width: 1103,
    height: 736,
    position: 'center 40%',
  },
} as const;
