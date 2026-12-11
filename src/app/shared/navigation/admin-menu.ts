import { AdminSection } from '../../core/auth/auth.constants';
import {
  ADMIN_ADOPTION_REQUESTS_PATH,
  ADMIN_CATS_PATH,
  ADMIN_CONTACT_REQUESTS_PATH,
  ADMIN_PATH,
} from './routes';

export const ADMIN_LABELS = {
  dashboard: "Panell d'administració",
  profile: 'Gestió del perfil',
  cats: 'Gats',
  adoptionRequests: "Sol·licituds d'adopció",
  contactRequests: 'Sol·licituds de contacte',
  news: 'Publicacions',
} as const;

export interface AdminMenuItem {
  label: string;
  icon: string;
  path: string;
  section?: AdminSection;
}

export const ADMIN_MENU: readonly AdminMenuItem[] = [
  { label: 'Inici', icon: 'fa-house', path: ADMIN_PATH },
  { label: ADMIN_LABELS.cats, icon: 'fa-cat', path: ADMIN_CATS_PATH, section: 'cats' },
  {
    label: ADMIN_LABELS.adoptionRequests,
    icon: 'fa-file-lines',
    path: ADMIN_ADOPTION_REQUESTS_PATH,
    section: 'adoptionRequests',
  },
  {
    label: ADMIN_LABELS.contactRequests,
    icon: 'fa-envelope',
    path: ADMIN_CONTACT_REQUESTS_PATH,
    section: 'contactRequests',
  },
  { label: ADMIN_LABELS.news, icon: 'fa-newspaper', path: `${ADMIN_PATH}/news`, section: 'news' },
];

export const ADMIN_LOGO_ALT = 'Sa Gatonera Blanes';

export const ADMIN_LAYOUT_TEXT = {
  mainMenu: 'Menú principal',
  account: 'Compte',
  publicSite: 'Veure la web pública',
} as const;

export const ADMIN_ACCOUNT_TEXT = {
  manageProfile: ADMIN_LABELS.profile,
  logout: 'Tanca la sessió',
} as const;
