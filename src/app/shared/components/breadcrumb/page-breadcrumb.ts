import { HOME_PATH, PAGE_LABELS } from '../../navigation/routes';
import { BreadcrumbItem } from './breadcrumb';

export function pageBreadcrumb(label: string): readonly BreadcrumbItem[] {
  return [{ label: PAGE_LABELS.home, link: HOME_PATH }, { label }];
}
