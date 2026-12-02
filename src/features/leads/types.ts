export type LeadStatus = "New" | "Contacted" | "Booked" | "No answer" | "Not interested";

export type Office = "Downtown" | "Westside" | "Northgate";

export type LeadSource =
  | "Facebook Ads"
  | "Google Ads"
  | "Website form"
  | "Instagram"
  | "Referral"
  | "Community event"
  | "Referral partner";

export const leadSources: readonly LeadSource[] = [
  "Facebook Ads",
  "Google Ads",
  "Website form",
  "Instagram",
  "Referral",
  "Community event",
  "Referral partner",
];

export const offices: readonly Office[] = ["Downtown", "Westside", "Northgate"];

export type Lead = {
  id: string;
  office: Office;
  /** Month bucket, e.g. "Nov 2026". */
  month: string;
  name: string;
  channel: string;
  phone: string;
  email: string;
  status: LeadStatus;
  stage: string;
  source: LeadSource;
  notes: string;
};

export type LeadMonth = {
  /** "All" or a month bucket like "Nov 2026". */
  id: string;
  label: string;
  total: number;
};

export type LeadsData = {
  months: LeadMonth[];
  leads: Lead[];
  offices: Office[];
  statuses: LeadStatus[];
  sources: LeadSource[];
};

/** One row of an admin's lead import, before it becomes a Lead. */
export type LeadImportRow = {
  name: string;
  email?: string;
  phone?: string;
  source?: string;
  office?: string;
  channel?: string;
  notes?: string;
};

export type LeadImportResult = { ok: true; imported: number; skipped: number } | { ok: false; error: string };
