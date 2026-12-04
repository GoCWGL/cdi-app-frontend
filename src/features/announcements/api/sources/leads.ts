import { getLeads } from "@/features/leads/api/get-leads";
import type { DatedAnnouncement } from "../../types";
import { FROM, shortDate } from "./shared";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 2026" → the last day of that month (when the month's leads are in), or null. */
function monthEnd(bucket: string): string | null {
  const [mon, year] = bucket.split(" ");
  const m = MONTHS.indexOf(mon);
  if (m === -1 || !Number(year)) return null;
  return new Date(Date.UTC(Number(year), m + 1, 0, 17)).toISOString();
}

/**
 * One lead update per month that has leads, counted from the same leads as
 * the client's Leads page. Only the latest month starts unread. Its id
 * includes the total, so leads added later in the month announce again.
 */
export async function leadAnnouncements(clientId: string, now: Date): Promise<DatedAnnouncement[]> {
  const { months, leads } = await getLeads(clientId);
  const buckets = months.filter((m) => m.id !== "All");

  return buckets.flatMap((month, i) => {
    const end = monthEnd(month.id);
    if (!end) return [];
    // The month in progress is dated today, not its last day.
    const at = end > now.toISOString() ? now.toISOString() : end;
    const inMonth = leads.filter((l) => l.month === month.id);
    const booked = inMonth.filter((l) => l.status === "Booked").length;
    const fresh = inMonth.filter((l) => l.status === "New").length;
    const sources = [...new Set(inMonth.map((l) => l.source))].slice(0, 3).join(", ");
    const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
    return [
      {
        at,
        announcement: {
          id: `leads-${month.id.replace(" ", "-")}-${month.total}`,
          category: "Leads" as const,
          title: `${plural(month.total, "lead")} in ${month.label}`,
          body: `${booked ? `${plural(booked, "lead")} booked an appointment` : "None booked yet"}, ${fresh} still new. ${sources ? `Top sources: ${sources}.` : ""}`.trim(),
          date: shortDate(at),
          cta: "View leads",
          link: { route: "leads" as const },
          pinned: false,
          unread: i === 0,
          from: FROM,
        },
      },
    ];
  });
}
