const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 2026" for the given date (UTC). */
export function monthBucket(date = new Date()): string {
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** The current month and the 11 before it, newest first, as "Nov 2026" buckets. */
export function recentMonthBuckets(count = 12, from = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => monthBucket(new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - i, 1))));
}

/**
 * Reads a sheet's month cell into a "Nov 2026" bucket. Accepts "Nov 2026",
 * "November 2026", "Nov '26", "Nov", "11/2026", "2026-11". A month without a
 * year takes the current year. Returns null when it can't be read.
 */
export function parseLeadMonth(value: string, now = new Date()): string | null {
  const text = value.trim().toLowerCase().replace(/[,.]/g, " ");
  if (!text) return null;
  const thisYear = now.getUTCFullYear();
  const fullYear = (y: string | undefined) => (!y ? thisYear : y.length === 2 ? 2000 + Number(y) : Number(y));
  const ok = (m: number, y: number) => (m >= 0 && m < 12 && y >= 2000 && y < 2100 ? `${MONTHS[m]} ${y}` : null);

  const numeric = text.match(/^(\d{1,2})\s*[/-]\s*(\d{4}|\d{2})$/) ?? null;
  if (numeric) return ok(Number(numeric[1]) - 1, fullYear(numeric[2]));
  const iso = text.match(/^(\d{4})\s*-\s*(\d{1,2})$/);
  if (iso) return ok(Number(iso[2]) - 1, Number(iso[1]));

  const named = text.match(/^([a-z]+)\s*(?:'|’)?\s*(\d{4}|\d{2})?$/);
  if (!named) return null;
  const m = MONTHS.findIndex((mon) => named[1].startsWith(mon.toLowerCase()));
  return m === -1 ? null : ok(m, fullYear(named[2]));
}
