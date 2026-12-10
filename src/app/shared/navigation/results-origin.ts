export const FROM_RESULTS_STATE = { fromResults: true } as const;

export function cameFromResults(state: unknown): boolean {
  return (state as Partial<typeof FROM_RESULTS_STATE> | null)?.fromResults === true;
}
