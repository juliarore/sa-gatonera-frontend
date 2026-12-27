export type LabelOption<S extends string> = { value: S; label: string };

export function labelOptions<S extends string>(labels: Record<S, string>): LabelOption<S>[] {
  return (Object.entries(labels) as [S, string][]).map(([value, label]) => ({ value, label }));
}
