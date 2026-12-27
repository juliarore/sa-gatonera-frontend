export const HOME_PATH = '/';
export const CATALOG_PATH = '/adopta/gats-adopcio';
export const FIND_COMPANION_PATH = '/adopta/troba-el-teu-company';
export const FIND_COMPANION_RESULTS_PATH = `${FIND_COMPANION_PATH}/resultats`;
export const ADOPTION_PROCESS_PATH = '/adopta/proces-adopcio';
export const ADOPTION_CONDITIONS_PATH = '/adopta/condicions-adopcio';
export const COLLABORATE_PATH = '/colabora';
export const NEWS_PATH = '/actualitat';
export const ABOUT_PATH = '/sobre-nosaltres';
export const CONTACT_PATH = '/contacte';
export const CONTACT_FORM_ANCHOR = 'formulari';
export const LEGAL_NOTICE_PATH = '/avis-legal';
export const PRIVACY_POLICY_PATH = '/politica-privacitat';
export const ADMIN_PATH = '/admin';
export const ADMIN_LOGIN_PATH = '/admin/login';
export const ADMIN_USERS_PATH = `${ADMIN_PATH}/users`;
export const ADMIN_PROFILE_PATH = `${ADMIN_PATH}/profile`;
export const ADMIN_CATS_PATH = `${ADMIN_PATH}/cats`;
export const ADMIN_ADOPTION_REQUESTS_PATH = `${ADMIN_PATH}/adoption-requests`;
export const ADMIN_CONTACT_REQUESTS_PATH = `${ADMIN_PATH}/contact-requests`;

export const PAGE_LABELS = {
  notFound: 'Pàgina no trobada',
  home: 'Inici',
  catalog: 'Gats en adopció',
  findCompanion: 'Troba el teu company de vida',
  adoptionProcess: "Procés d'adopció",
  adoptionConditions: "Condicions d'adopció",
  collaborate: 'Col·labora',
  collaborateTitle: 'Col·labora amb nosaltres',
  news: 'Actualitat',
  about: 'Sobre nosaltres',
  contact: 'Contacte',
  legalNotice: 'Avís legal',
  privacyPolicy: 'Política de privacitat',
} as const;
