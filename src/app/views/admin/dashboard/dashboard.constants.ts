import { ADMIN_LABELS } from '../../../layouts/admin-layout/admin-menu';
import { ADMIN_PATH } from '../../../shared/navigation/routes';
import { CatStatus } from '../cats/cat.models';
import { DashboardCatCounts } from './dashboard.models';

export const CATS_LIST_PATH = `${ADMIN_PATH}/cats`;
export const ADOPTION_REQUESTS_LIST_PATH = `${ADMIN_PATH}/adoption-requests`;

const URGENT_CATS_LABEL = 'Gats urgents';

const GREETINGS = [
  { until: 6, text: 'Bona nit' },
  { until: 14, text: 'Bon dia' },
  { until: 21, text: 'Bona tarda' },
  { until: 24, text: 'Bona nit' },
] as const;

export function greeting(name: string, hour: number = new Date().getHours()): string {
  const text = GREETINGS.find((item) => hour < item.until)?.text ?? GREETINGS[0].text;
  const firstName = name.trim().split(/\s+/)[0];
  return firstName ? `${text}, ${firstName}` : text;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

type StatTone = CatStatus | 'urgent';

interface CatStat {
  key: keyof DashboardCatCounts;
  label: string;
  icon: string;
  tone: StatTone;
  queryParams: Record<string, string>;
  accessibleName: (count: number) => string;
}

const statusFilter = (status: CatStatus) => ({ status });

export const URGENT_CATS_QUERY = { urgent: 'true' } as const;

export const CAT_STATS: readonly CatStat[] = [
  {
    key: 'available',
    label: 'Gats en adopció',
    icon: 'fa-cat',
    tone: 'available',
    queryParams: statusFilter('available'),
    accessibleName: (count) => `${plural(count, 'gat', 'gats')} en adopció`,
  },
  {
    key: 'reserved',
    label: 'Gats reservats',
    icon: 'fa-circle-info',
    tone: 'reserved',
    queryParams: statusFilter('reserved'),
    accessibleName: (count) => plural(count, 'gat reservat', 'gats reservats'),
  },
  {
    key: 'fostered',
    label: 'Gats en acollida',
    icon: 'fa-house',
    tone: 'in_foster',
    queryParams: statusFilter('in_foster'),
    accessibleName: (count) => `${plural(count, 'gat', 'gats')} en acollida`,
  },
  {
    key: 'adopted',
    label: 'Gats adoptats',
    icon: 'fa-circle-check',
    tone: 'adopted',
    queryParams: statusFilter('adopted'),
    accessibleName: (count) => plural(count, 'gat adoptat', 'gats adoptats'),
  },
  {
    key: 'urgent',
    label: URGENT_CATS_LABEL,
    icon: 'fa-circle-exclamation',
    tone: 'urgent',
    queryParams: URGENT_CATS_QUERY,
    accessibleName: (count) => plural(count, 'gat urgent', 'gats urgents'),
  },
];

export const PENDING_ADOPTION_REQUESTS_QUERY = { status: 'pending' } as const;

export const DASHBOARD_TEXT = {
  subtitle: "Resum de l'activitat de l'associació.",
  loading: 'Carregant el resum...',
  error: "No s'ha pogut carregar el resum. Torna-ho a provar.",
  noSections: 'De moment no hi ha cap resum disponible per al teu perfil.',
  cats: {
    title: ADMIN_LABELS.cats,
  },
  pending: {
    title: 'Sol·licituds pendents',
    count: (count: number) => plural(count, 'pendent', 'pendents'),
    manage: 'Gestionar sol·licituds',
    manageLabel: "Gestionar les sol·licituds d'adopció pendents",
    empty: 'No hi ha sol·licituds pendents.',
    catLabel: 'Gat',
    applicantLabel: 'Sol·licitant',
  },
  attention: {
    title: URGENT_CATS_LABEL,
    empty: 'No hi ha cap gat urgent.',
    seeAll: (count: number) => `Veure tots (${count})`,
    seeAllLabel: (count: number) => `Veure tots els gats urgents (${count})`,
  },
  featured: {
    title: "Gats destacats a la pàgina d'inici",
    empty: 'No hi ha cap gat destacat.',
    cardLabel: (name: string, status: string, urgent: string | null) =>
      [name, status, urgent].filter(Boolean).join(', '),
  },
} as const;
