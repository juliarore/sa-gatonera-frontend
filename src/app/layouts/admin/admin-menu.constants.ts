import { AdminSection } from '../../core/auth/auth.constants';
import {
  ADMIN_ADOPTION_REQUESTS_PATH,
  ADMIN_CATS_PATH,
  ADMIN_CONTACT_REQUESTS_PATH,
  ADMIN_PATH,
  ADMIN_PROFILE_PATH,
  ADMIN_USERS_PATH,
} from '../../shared/navigation/routes';

export const ADMIN_LABELS = {
  dashboard: "Panell d'administració",
  profile: 'Gestió del perfil',
  cats: 'Gats',
  adoptionRequests: "Sol·licituds d'adopció",
  contactRequests: 'Sol·licituds de contacte',
  news: 'Publicacions',
  users: "Gestió d'usuaris",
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

export const ADMIN_ACCOUNT_MENU: readonly AdminMenuItem[] = [
  { label: ADMIN_LABELS.profile, icon: 'fa-user', path: ADMIN_PROFILE_PATH },
  { label: ADMIN_LABELS.users, icon: 'fa-users', path: ADMIN_USERS_PATH, section: 'users' },
];

export const ADMIN_LOGO_ALT = 'Sa Gatonera Blanes';

export const ADMIN_LAYOUT_TEXT = {
  mainMenu: 'Menú principal',
  account: 'Compte',
  publicSite: 'Veure la web pública',
} as const;

export const ADMIN_ACCOUNT_TEXT = {
  logout: 'Tancar la sessió',
} as const;
