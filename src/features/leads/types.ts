export type LeadStatus = "New" | "Contacted" | "Booked" | "No answer" | "Not interested";

export type Office = "Downtown" | "Westside" | "Northgate";

export type LeadSource = "Facebook Ads" | "Google Ads" | "Website form" | "Instagram" | "Referral";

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
