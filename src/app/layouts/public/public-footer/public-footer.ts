import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TOP_NAVIGATION } from '../../../core/page-focus.service';
import { MenuLink } from '../../../shared/navigation/menu-link';
import {
  ABOUT_PATH,
  CONTACT_PATH,
  HOME_PATH,
  LEGAL_NOTICE_PATH,
  NEWS_PATH,
  PRIVACY_POLICY_PATH,
} from '../../../shared/navigation/routes';
import { SOCIAL_LINKS } from '../../../shared/navigation/social-links';
import { MENU_ITEMS, MenuGroupItem } from '../public-header/public-menu';

const FOOTER_COLUMNS: readonly MenuGroupItem[] = [
  ...MENU_ITEMS.filter((item): item is MenuGroupItem => item.kind === 'group'),
  {
    kind: 'group',
    key: 'association',
    label: 'Sa Gatonera',
    links: [
      { label: 'Sobre nosaltres', path: ABOUT_PATH },
      { label: 'Actualitat', path: NEWS_PATH },
      { label: 'Contacte', path: CONTACT_PATH },
    ],
  },
];

const LEGAL_LINKS: readonly MenuLink[] = [
  { label: 'Avís legal', path: LEGAL_NOTICE_PATH },
  { label: 'Política de privacitat', path: PRIVACY_POLICY_PATH },
];

@Component({
  imports: [RouterLink],
  selector: 'app-public-footer',
  templateUrl: './public-footer.html',
  styleUrl: './public-footer.scss',
})
export class PublicFooter {
  protected readonly homePath = HOME_PATH;
  protected readonly topNavigation = TOP_NAVIGATION;
  protected readonly columns = FOOTER_COLUMNS;
  protected readonly legalLinks = LEGAL_LINKS;
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly year = new Date().getFullYear();
}
