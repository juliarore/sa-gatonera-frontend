import { AdminSection } from '../../core/auth/auth.constants';
import { ADMIN_PATH } from '../../shared/navigation/routes';

export const ADMIN_LABELS = {
  dashboard: "Panell d'administració",
  cats: 'Gats',
  adoptionRequests: "Sol·licituds d'adopció",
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
  { label: ADMIN_LABELS.cats, icon: 'fa-cat', path: `${ADMIN_PATH}/cats`, section: 'cats' },
  {
    label: ADMIN_LABELS.adoptionRequests,
    icon: 'fa-file-lines',
    path: `${ADMIN_PATH}/adoption-requests`,
    section: 'adoptionRequests',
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
  manageAccount: 'Gestió del compte',
  logout: 'Tanca la sessió',
} as const;
