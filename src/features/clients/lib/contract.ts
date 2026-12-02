const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Contract lengths offered when adding a client, in months. */
export const contractLengths = [3, 6, 12, 18, 24] as const;

const parse = (month: string) => {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const year = Number(m[1]);
  const index = Number(m[2]) - 1;
  return index >= 0 && index < 12 && year >= 2000 && year < 2100 ? { year, index } : null;
};

/** "2026-03" for the given date (UTC). */
export function monthKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isMonthKey(value: string): boolean {
  return parse(value) !== null;
}

/** "2026-03" → "Mar 2026". */
export function monthKeyLabel(month: string): string {
  const p = parse(month);
  return p ? `${MONTHS[p.index]} ${p.year}` : month;
}

/** Start-month choices: the past 11 months, this month and the next 3, newest first. */
export function startMonthOptions(from = new Date()): { value: string; label: string }[] {
  return Array.from({ length: 15 }, (_, i) => {
    const key = monthKey(new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 3 - i, 1)));
    return { value: key, label: monthKeyLabel(key) };
  });
}

export type ContractStatus = { remaining: number; total: number; startLabel: string; endLabel: string; notStarted: boolean };

/**
 * Months left on a contract, counting the current month. A contract starting
 * in March for 12 months runs March through February.
 */
export function contractStatus(contract: { startMonth: string; months: number }, now = new Date()): ContractStatus | null {
  const start = parse(contract.startMonth);
  if (!start || contract.months < 1) return null;
  const elapsed = (now.getUTCFullYear() - start.year) * 12 + (now.getUTCMonth() - start.index);
  const end = monthKey(new Date(Date.UTC(start.year, start.index + contract.months - 1, 1)));
  return {
    remaining: Math.max(0, Math.min(contract.months, contract.months - elapsed)),
    total: contract.months,
    startLabel: monthKeyLabel(contract.startMonth),
    endLabel: monthKeyLabel(end),
    notStarted: elapsed < 0,
  };
}
