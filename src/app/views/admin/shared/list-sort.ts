export type SortDirection = 'asc' | 'desc';

export interface SortColumn<S extends string> {
  sort: S;
  header: string;
  label: string;
  directions: Record<SortDirection, string>;
}

interface SortState<S extends string> {
  sort: S;
  dir: SortDirection;
}

export function nextSort<S extends string>(
  current: SortState<S>,
  sort: S,
  defaults: SortState<S>,
): SortState<S> {
  const isActive = sort === current.sort;
  if (isActive && current.dir === 'asc') {
    return { sort, dir: 'desc' };
  }
  if (isActive && sort !== defaults.sort) {
    return defaults;
  }
  return { sort, dir: 'asc' };
}

export function ariaSort<S extends string>(
  current: SortState<S>,
  sort: S,
): 'ascending' | 'descending' | 'none' {
  if (current.sort !== sort) {
    return 'none';
  }
  return current.dir === 'asc' ? 'ascending' : 'descending';
}

export function sortDescription<S extends string>(
  columns: readonly SortColumn<S>[],
  current: SortState<S>,
): string {
  const column = columns.find((item) => item.sort === current.sort)!;
  return `${column.label} (${column.directions[current.dir]})`;
}
