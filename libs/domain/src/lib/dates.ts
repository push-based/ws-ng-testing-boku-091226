const DAY_MS = 86_400_000;

/** `YYYY-MM-DD` of a date, in UTC. */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (negative when `b` is earlier). Both are ISO strings. */
export function daysBetween(a: string, b: string): number {
  return Math.round(
    (Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / DAY_MS,
  );
}
