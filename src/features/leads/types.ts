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

/** Office, status and source may be one of the listed options or custom text typed in when the lead was added. */
export type Lead = {
  id: string;
  office: string;
  /** Month bucket, e.g. "Nov 2026". */
  month: string;
  name: string;
  /** Shown as "Business Connect". */
  channel: string;
  phone: string;
  email: string;
  status: string;
  stage: string;
  source: string;
  notes: string;
  /** Business address: street, then city, state or province, and country. Blank when not given. */
  address: string;
  city: string;
  state: string;
  country: string;
  /** The lead sheet's "Code" column, free text. Blank when not given. */
  code: string;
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
  /** The listed options, then any custom values this client's leads use. */
  offices: string[];
  statuses: string[];
  sources: string[];
};

/**
 * One lead an admin adds or imports, before it becomes a Lead. Mirrors the
 * client's lead sheet: Month, Code, Contact / Lead Name, Business Connect,
 * Contact Number, Email, Address, Stage, Source, Notes, plus our own Office,
 * Status, City, State and Country. ("Total" is the monthly count, worked out
 * from the leads themselves.)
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
  /** Business address: street and number, suite or unit. */
  address?: string;
  city?: string;
  /** State or province. */
  state?: string;
  country?: string;
  code?: string;
};

export type LeadImportResult = { ok: true; imported: number; skipped: number } | { ok: false; error: string };
