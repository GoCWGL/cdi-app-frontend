import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";
import type { LeadStatus } from "@/features/leads";

export type PortalKpi = {
  label: string;
  value: string;
  delta: string;
  sub: string;
  icon: IconName;
  tone: Tone;
};

export type RecentLead = {
  id: string;
  name: string;
  office: string;
  source: string;
  when: string;
  status: LeadStatus;
};

export type PortalNews = { id: string; title: string; meta: string; tone: Tone };

export type PortalDashboardData = {
  dateLabel: string;
  kpis: PortalKpi[];
  monthlyLeads: { month: string; count: number }[];
  leadsSinceLabel: string;
  leadsSinceTotal: number;
  sources: { name: string; count: number }[];
  sourcesMonth: string;
  recentLeads: RecentLead[];
  news: PortalNews[];
  membership: {
    plan: string;
    note: string;
    /** A monthly allowance to show, when the plan has one. */
    usage?: { label: string; used: number; allowance: number };
  };
};
