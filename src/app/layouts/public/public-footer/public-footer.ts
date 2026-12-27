import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TOP_NAVIGATION } from '../../../core/page-focus.service';
import {
  ABOUT_PATH,
  CONTACT_PATH,
  HOME_PATH,
  LEGAL_NOTICE_PATH,
  NEWS_PATH,
  PRIVACY_POLICY_PATH,
  PAGE_LABELS,
} from '../../../shared/navigation/routes';
import { FOOTER_LOGO, LOGO_HOME_ALT } from '../../../shared/site/logo.constants';
import { NEW_TAB_NOTICE } from '../../../shared/text/ui-text.constants';
import { SOCIAL_LINKS } from '../../../shared/site/site-links.constants';
import { MENU_ITEMS, MenuGroupItem } from '../public-header/public-menu.constants';

const FOOTER_COLUMNS: readonly MenuGroupItem[] = [
  ...MENU_ITEMS.filter((item): item is MenuGroupItem => item.kind === 'group'),
  {
    kind: 'group',
    key: 'association',
    label: 'Sa Gatonera',
    links: [
      { label: PAGE_LABELS.about, path: ABOUT_PATH },
      { label: PAGE_LABELS.news, path: NEWS_PATH },
      { label: PAGE_LABELS.contact, path: CONTACT_PATH },
    ],
  },
  {
    kind: 'group',
    key: 'legal',
    label: 'Legal',
    links: [
      { label: PAGE_LABELS.legalNotice, path: LEGAL_NOTICE_PATH },
      { label: PAGE_LABELS.privacyPolicy, path: PRIVACY_POLICY_PATH },
    ],
  },
];

@Component({
  imports: [RouterLink],
  selector: 'app-public-footer',
  templateUrl: './public-footer.html',
  styleUrl: './public-footer.scss',
})
export class PublicFooter {
  protected readonly logoAlt = LOGO_HOME_ALT;
  protected readonly logo = FOOTER_LOGO;
  protected readonly homePath = HOME_PATH;
  protected readonly topNavigation = TOP_NAVIGATION;
  protected readonly columns = FOOTER_COLUMNS;
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly newTabNotice = NEW_TAB_NOTICE;
  protected readonly year = new Date().getFullYear();
}
