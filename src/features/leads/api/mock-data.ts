import { leadSources, leadStatuses, offices, type Lead, type LeadsData, type LeadSource, type LeadStatus, type Office } from "../types";

// Sample data from the design. Remove once the API is wired up.

type Row = [Office, string, string, string, string, string, LeadStatus, string, LeadSource, string];

const rows: Row[] = [
  ["Downtown", "Nov 2026", "Marcus Bell", "Phone call", "(503) 555-0147", "marcus.bell@gmail.com", "New", "Inquiry", "Facebook Ads", "Asked about Invisalign pricing. Prefers evening calls after 5 PM."],
  ["Westside", "Nov 2026", "Aisha Grant", "SMS", "(503) 555-0112", "aisha.grant@outlook.com", "Booked", "Appointment set", "Google Ads", "New-patient cleaning booked Dec 3 at 10:00 AM with Dr. Reyes."],
  ["Northgate", "Nov 2026", "Tom Whitaker", "Email", "(503) 555-0189", "tom.whitaker@yahoo.com", "Contacted", "Follow-up", "Website form", "Interested in implants consult. Sent financing options, follow up Friday."],
  ["Downtown", "Nov 2026", "Lucia Romero", "Messenger", "(503) 555-0163", "lucia.romero@gmail.com", "No answer", "Follow-up", "Instagram", "Two call attempts, left voicemail. SMS reminder scheduled."],
  ["Westside", "Nov 2026", "Ben Carter", "Phone call", "(503) 555-0121", "ben.carter@icloud.com", "Booked", "Patient", "Referral", "Referred by existing patient. Completed first visit Nov 24."],
  ["Northgate", "Nov 2026", "Priya Shah", "SMS", "(503) 555-0198", "priya.shah@gmail.com", "New", "Inquiry", "Facebook Ads", "Whitening promo lead. Wants a weekend slot."],
  ["Downtown", "Oct 2026", "Grace Kim", "Phone call", "(503) 555-0134", "grace.kim@gmail.com", "Booked", "Patient", "Google Ads", "Converted. Family of 4, all booked for cleanings."],
  ["Westside", "Oct 2026", "Derek Owens", "Email", "(503) 555-0176", "derek.owens@outlook.com", "Not interested", "Lost", "Website form", "Chose a clinic closer to work."],
  ["Northgate", "Oct 2026", "Hannah Lee", "Messenger", "(503) 555-0109", "hannah.lee@gmail.com", "Contacted", "Follow-up", "Instagram", "Asked about kids’ dentistry. Sent pediatric info pack."],
  ["Downtown", "Sep 2026", "Omar Haddad", "Phone call", "(503) 555-0155", "omar.haddad@gmail.com", "Booked", "Patient", "Facebook Ads", "Emergency visit, now on 6-month recall."],
];

const leads: Lead[] = rows.map(([office, month, name, channel, phone, email, status, stage, source, notes], i) => ({
  id: `l${i + 1}`,
  office,
  month,
  name,
  channel,
  phone,
  email,
  status,
  stage,
  source,
  notes,
}));

/** Sample lead rows; each client gets the first few (see sampleLeadCounts). */
export const sampleLeads: Lead[] = leads;

/**
 * How many sample leads each sample client has. Clients added in the app start
 * with none. Every lead count in the app is worked out from these rows plus the
 * leads an admin adds, so Client Progress, the Clients list and the client's
 * Leads page always agree.
 */
export const sampleLeadCounts: Record<string, number> = {
  "lakeview-dental": 10,
  "northpeak-physio": 8,
  "brightwater-pediatrics": 7,
  "summit-smiles": 5,
  "harbor-family-law": 3,
  "riverside-chiro": 0,
};

export const leadFilters: Pick<LeadsData, "offices" | "statuses" | "sources"> = {
  offices: [...offices],
  statuses: [...leadStatuses],
  sources: [...leadSources],
};
