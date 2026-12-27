import { COLLABORATE_LABELS } from '../../../shared/collaborate/collaborate-options.constants';
import {
  ABOUT_PATH,
  ADOPTION_CONDITIONS_PATH,
  ADOPTION_PROCESS_PATH,
  CATALOG_PATH,
  COLLABORATE_PATH,
  CONTACT_PATH,
  FIND_COMPANION_PATH,
  HOME_PATH,
  NEWS_PATH,
  PAGE_LABELS,
} from '../../../shared/navigation/routes';

interface MenuLink {
  label: string;
  path: string;
  fragment?: string;
}

interface MenuSingleItem extends MenuLink {
  kind: 'link';
}

export interface MenuGroupItem {
  kind: 'group';
  key: string;
  label: string;
  links: MenuLink[];
}

type MenuItem = MenuSingleItem | MenuGroupItem;

export const MENU_ITEMS: readonly MenuItem[] = [
  { kind: 'link', label: PAGE_LABELS.home, path: HOME_PATH },
  {
    kind: 'group',
    key: 'adopt',
    label: 'Adopta',
    links: [
      { label: PAGE_LABELS.catalog, path: CATALOG_PATH },
      { label: PAGE_LABELS.findCompanion, path: FIND_COMPANION_PATH },
      { label: PAGE_LABELS.adoptionProcess, path: ADOPTION_PROCESS_PATH },
      { label: PAGE_LABELS.adoptionConditions, path: ADOPTION_CONDITIONS_PATH },
    ],
  },
  {
    kind: 'group',
    key: 'collaborate',
    label: PAGE_LABELS.collaborate,
    links: [
      { label: COLLABORATE_LABELS.donate, path: COLLABORATE_PATH },
      { label: COLLABORATE_LABELS.volunteer, path: COLLABORATE_PATH, fragment: 'voluntariat' },
      { label: COLLABORATE_LABELS.member, path: COLLABORATE_PATH, fragment: 'socis' },
    ],
  },
  { kind: 'link', label: PAGE_LABELS.news, path: NEWS_PATH },
  { kind: 'link', label: PAGE_LABELS.about, path: ABOUT_PATH },
  { kind: 'link', label: PAGE_LABELS.contact, path: CONTACT_PATH },
];
