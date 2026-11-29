export function toDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function toInputDate(displayDate: string): string {
  const [day, month, year] = displayDate.split('/');
  return `${year}-${month}-${day}`;
}

export function todayInputDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const DATE_TIME_PARTS = new Intl.DateTimeFormat('ca-ES', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function toDisplayDateTime(isoDateTime: string): string {
  const parts = Object.fromEntries(
    DATE_TIME_PARTS.formatToParts(new Date(isoDateTime)).map(({ type, value }) => [type, value]),
  );
  return `${parts['day']}/${parts['month']}/${parts['year']} ${parts['hour']}:${parts['minute']}`;
}

const RELATIVE_AGE_TEXT = {
  today: 'avui',
  yesterday: 'ahir',
  daysAgo: (days: number) => `fa ${days} dies`,
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const RELATIVE_AGE_MAX_DAYS = 14;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function toRelativeAge(isoDateTime: string, now: Date = new Date()): string {
  const date = new Date(isoDateTime);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS);
  if (days <= 0) {
    return RELATIVE_AGE_TEXT.today;
  }
  if (days === 1) {
    return RELATIVE_AGE_TEXT.yesterday;
  }
  if (days < RELATIVE_AGE_MAX_DAYS) {
    return RELATIVE_AGE_TEXT.daysAgo(days);
  }
  return toDisplayDate(todayInputDate(date));
}
