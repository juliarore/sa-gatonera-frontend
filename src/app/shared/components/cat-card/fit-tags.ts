export function fitTags(
  widths: readonly number[],
  rowWidth: number,
  gap: number,
  rows: number,
): number {
  let row = 1;
  let used = 0;
  let count = 0;
  for (const width of widths) {
    if (used && used + gap + width > rowWidth) {
      row++;
      used = width;
    } else {
      used += used ? gap + width : width;
    }
    if (row > rows) {
      break;
    }
    count++;
  }
  return count;
}
