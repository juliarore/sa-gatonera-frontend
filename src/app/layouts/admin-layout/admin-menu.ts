import { AdminSection } from '../../core/auth/auth.constants';
import { ADMIN_PATH } from '../../shared/navigation/routes';

export interface AdminMenuItem {
  label: string;
  icon: string;
  path: string;
  section?: AdminSection;
}

export const ADMIN_MENU: readonly AdminMenuItem[] = [
  { label: 'Inici', icon: 'fa-house', path: ADMIN_PATH },
  { label: 'Gats', icon: 'fa-cat', path: `${ADMIN_PATH}/cats`, section: 'cats' },
  {
    label: "Sol·licituds d'adopció",
    icon: 'fa-file-lines',
    path: `${ADMIN_PATH}/adoption-requests`,
    section: 'adoptionRequests',
  },
  { label: 'Publicacions', icon: 'fa-newspaper', path: `${ADMIN_PATH}/news`, section: 'news' },
];

export const ADMIN_ACCOUNT_TEXT = {
  manageAccount: 'Gestió del compte',
  logout: 'Tanca la sessió',
} as const;
