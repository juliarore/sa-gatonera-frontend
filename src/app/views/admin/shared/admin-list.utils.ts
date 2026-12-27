import { Signal } from '@angular/core';
import { debounceTime, filter, map, OperatorFunction, pipe } from 'rxjs';
import { SEARCH_DELAY_MS } from '../../../shared/forms/search-delay.constants';
import { CLEAR_FILTERS_LABEL } from '../../../shared/text/ui-text.constants';

export const PAGE_SIZE = 10;

export interface AdminPage<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface CountNoun {
  one: string;
  other: string;
}

const counted = (total: number, noun: CountNoun) => (total === 1 ? noun.one : noun.other);

const RECORD_NOUN: CountNoun = { one: 'registre', other: 'registres' };

export const ADMIN_LIST_TEXT = {
  filtersTitle: 'Cerca i filtres',
  clearFilters: CLEAR_FILTERS_LABEL,
  allStatuses: 'Tots els estats',
  actions: 'Accions',
  records: (total: number) => `${total} ${counted(total, RECORD_NOUN)}`,
  showing: (first: number, last: number, total: number, noun: CountNoun) =>
    `Mostrant ${first}–${last} de ${total} ${counted(total, noun)}`,
} as const;

export function pageParam(value: string | null): number {
  const page = /^\d+$/.test(value ?? '') ? Number(value) : 1;
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

export function shownRange(page: AdminPage<unknown> | null): { first: number; last: number } {
  return page
    ? {
        first: (page.page - 1) * page.limit + 1,
        last: Math.min(page.page * page.limit, page.total),
      }
    : { first: 0, last: 0 };
}

export function debouncedSearch(draft: Signal<string>): OperatorFunction<string, string> {
  return pipe(
    debounceTime(SEARCH_DELAY_MS),
    filter((search) => search === draft()),
    map((search) => search.trim()),
  );
}

export function isNavigablePage(page: number, current: AdminPage<unknown> | null): boolean {
  return !!current && page >= 1 && page <= current.totalPages && page !== current.page;
}

export function pageAfterDelete(current: AdminPage<unknown> | null): number | null {
  return current && current.items.length === 1 && current.page > 1 ? current.page - 1 : null;
}

export function deleteNotice(
  navigationState: Record<string, unknown> | undefined,
  text: { deleted: string; gone: string },
): string | null {
  if (navigationState?.['deleted']) {
    return text.deleted;
  }
  return navigationState?.['gone'] ? text.gone : null;
}
