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

export const leadStatuses: readonly LeadStatus[] = ["New", "Contacted", "Booked", "No answer", "Not interested"];

/** Where the lead is in the patient journey ("Stage" column). */
export const leadStages = ["Inquiry", "Follow-up", "Appointment set", "Patient", "Lost"] as const;

/** How the lead first connected with the business ("Business Connect" column). Free text is also accepted. */
export const businessConnects = ["Phone call", "SMS", "Email", "Messenger", "In person", "Walk-in"] as const;

export type Lead = {
  id: string;
  office: Office;
  /** Month bucket, e.g. "Nov 2026". */
  month: string;
  name: string;
  /** Shown as "Business Connect". */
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

/**
 * One lead an admin adds or imports, before it becomes a Lead. Mirrors the
 * client's lead sheet: Office, Month, Contact / Lead Name, Business Connect,
 * Contact Number, Email, Status, Stage, Source, Notes. ("Total" is the monthly
 * count, worked out from the leads themselves.)
 */
export type LeadImportRow = {
  office?: string;
  /** "Nov 2026", "Nov", "November", "11/2026" or "2026-11"; blank means this month. */
  month?: string;
  name: string;
  channel?: string;
  phone?: string;
  email?: string;
  status?: string;
  stage?: string;
  source?: string;
  notes?: string;
};

export type LeadImportResult = { ok: true; imported: number; skipped: number } | { ok: false; error: string };
