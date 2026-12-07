import type { Tone } from "@/components/ui/tone";
import { getAnnouncements } from "@/features/announcements/api/get-announcements";
import { categoryLabel, type AnnouncementCategory } from "@/features/announcements/types";
import { getClientAccount } from "@/features/clients/api/get-clients";
import type { Lead, LeadsData } from "@/features/leads/types";
import { serverGetIfAllowed } from "@/lib/api/server";
import { today } from "@/lib/time/today";
import type { PortalDashboardData } from "../types";

const MONTHS_SHOWN = 6;
const newsTone: Record<AnnouncementCategory, Tone> = { Leads: "primary", "Social post": "violet", Billing: "info" };

/** "Nov 2026": the month bucket leads are filed under. */
const bucket = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const percentChange = (now: number, before: number) =>
  before ? `${now >= before ? "+" : ""}${Math.round(((now - before) / before) * 100)}%` : now ? "New" : "—";

/**
 * The client portal home, worked out from the client's own leads and
 * announcements on the CRM Server. Months are the lead sheet's month buckets.
 */
export async function getPortalDashboard(clientId: string): Promise<PortalDashboardData> {
  const id = encodeURIComponent(clientId);
  const [now, account, leadsData, announcements] = await Promise.all([
    today(),
    getClientAccount(clientId),
    serverGetIfAllowed<LeadsData>(`/clients/${id}/leads`),
    getAnnouncements(clientId),
  ]);
  const leads: Lead[] = leadsData?.leads ?? [];

  // The last six months, oldest first, with zero for months without leads.
  const months = Array.from({ length: MONTHS_SHOWN }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS_SHOWN - 1 - i), 1));
    return { key: bucket(d), label: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }), long: d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }) };
  });
  const byMonth = (key: string) => leads.filter((l) => l.month === key);
  const monthlyLeads = months.map((m) => ({ month: m.label, count: byMonth(m.key).length }));

  const thisMonth = byMonth(months.at(-1)!.key);
  const lastMonth = byMonth(months.at(-2)!.key);
  const booked = (list: Lead[]) => list.filter((l) => l.status === "Booked").length;
  const rate = (list: Lead[]) => (list.length ? Math.round((booked(list) / list.length) * 100) : 0);
  const vs = `vs ${months.at(-2)!.long}`;
  const sinceTotal = monthlyLeads.reduce((sum, m) => sum + m.count, 0);

  const sourceCounts = new Map<string, number>();
  for (const lead of thisMonth) sourceCounts.set(lead.source, (sourceCounts.get(lead.source) ?? 0) + 1);

  return {
    dateLabel: now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
    kpis: [
      { label: "New leads", value: String(thisMonth.length), delta: percentChange(thisMonth.length, lastMonth.length), sub: vs, icon: "targetSimple", tone: "primary" },
      { label: "Appointments booked", value: String(booked(thisMonth)), delta: `${booked(thisMonth) - booked(lastMonth) >= 0 ? "+" : ""}${booked(thisMonth) - booked(lastMonth)}`, sub: vs, icon: "calendar", tone: "success" },
      { label: "Lead → patient", value: `${rate(thisMonth)}%`, delta: `${rate(thisMonth) - rate(lastMonth) >= 0 ? "+" : ""}${rate(thisMonth) - rate(lastMonth)} pts`, sub: vs, icon: "trendUp", tone: "info" },
      { label: "Awaiting contact", value: String(leads.filter((l) => l.status === "New").length), delta: "In progress", sub: "by our team", icon: "checkSquare", tone: "warning" },
    ],
    monthlyLeads,
    leadsSinceLabel: `leads since ${months[0].long}`,
    leadsSinceTotal: sinceTotal,
    sourcesMonth: months.at(-1)!.long,
    sources: [...sourceCounts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    recentLeads: leads.slice(0, 5).map((l) => ({ id: l.id, name: l.name, office: l.office, source: l.source, when: l.month, status: l.status })),
    news: announcements.announcements.slice(0, 3).map((a) => ({ id: a.id, title: a.title, meta: `${categoryLabel[a.category]} · ${a.date}`, tone: newsTone[a.category] })),
    membership: {
      plan: account?.plan || "No plan yet",
      note: account?.contract ? `${account.contract.months}-month contract from ${account.contract.startMonth}` : "Contract not set yet",
    },
  };
}
