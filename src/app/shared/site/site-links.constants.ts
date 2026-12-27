export const SITE_HOST = 'sagatonerablanes.netlify.app';
export const SITE_URL = `https://${SITE_HOST}`;

interface SocialLink {
  label: string;
  handle: string;
  url: string;
  icon: string;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: 'Instagram',
    handle: '@sagatonerablanes',
    url: 'https://www.instagram.com/sagatonerablanes/',
    icon: 'fa-instagram',
  },
  { label: 'X', handle: '@SaGatonera', url: 'https://x.com/SaGatonera', icon: 'fa-x-twitter' },
];

export const CONTACT_EMAIL = 'adopcions@sagatonerablanes.cat';
