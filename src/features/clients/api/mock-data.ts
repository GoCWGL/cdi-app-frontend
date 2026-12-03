import type { ClientAccount } from "../types";

/**
 * Stored shape: the plan name is looked up from the package at read time, and
 * leadsThisMonth is a sample starting count that added leads are counted on top of.
 * The portal login comes from the auth users at read time.
 */
export type StoredClient = Omit<ClientAccount, "plan" | "portalLogin"> & {
  /** When an admin last emailed the portal login (ISO). */
  loginSentAt?: string;
};

// Sample client accounts. IDs match the temporary users in lib/auth/mock-users.ts.
// planId is the Finance package (p1 Community Growth, p2 Community Growth Plus),
// matching what each client is invoiced for. Every portal currently shows the same sample leads/announcements data.

export const mockClients: StoredClient[] = [
  {
    id: "lakeview-dental",
    displayName: "Lakeview Dental",
    businessName: "Lakeview Dental Group",
    initials: "LD",
    planId: "p2",
    status: "Active",
    contract: { startMonth: "2026-03", months: 12 },
    leadsThisMonth: 42,
    primaryContact: { name: "Dr. Dana Reyes", firstName: "Dana", initials: "DR", role: "Owner", email: "dana@lakeviewdental.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "northpeak-physio",
    displayName: "Northpeak Physio",
    businessName: "Northpeak Physiotherapy",
    initials: "NP",
    planId: "p1",
    status: "Active",
    contract: { startMonth: "2026-06", months: 12 },
    leadsThisMonth: 27,
    primaryContact: { name: "Sam Patel", firstName: "Sam", initials: "SP", role: "Clinic director", email: "sam@northpeakphysio.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "harbor-family-law",
    displayName: "Harbor Family Law",
    businessName: "Harbor Family Law LLP",
    initials: "HF",
    planId: "p1",
    status: "Onboarding",
    contract: { startMonth: "2026-11", months: 6 },
    leadsThisMonth: 9,
    primaryContact: { name: "Jordan Hale", firstName: "Jordan", initials: "JH", role: "Managing partner", email: "jordan@harborfamilylaw.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "brightwater-pediatrics",
    displayName: "Brightwater Pediatrics",
    businessName: "Brightwater Pediatrics",
    initials: "BP",
    planId: "p2",
    status: "Active",
    contract: { startMonth: "2026-01", months: 12 },
    leadsThisMonth: 31,
    primaryContact: { name: "Dr. Elena Ruiz", firstName: "Elena", initials: "ER", role: "Medical director", email: "elena@brightwaterpeds.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "summit-smiles",
    displayName: "Summit Smiles",
    businessName: "Summit Smiles Orthodontics",
    initials: "SS",
    planId: "p1",
    status: "Active",
    contract: { startMonth: "2025-09", months: 18 },
    leadsThisMonth: 18,
    primaryContact: { name: "Dr. Kevin Osei", firstName: "Kevin", initials: "KO", role: "Owner", email: "kevin@summitsmiles.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "riverside-chiro",
    displayName: "Riverside Chiro",
    businessName: "Riverside Chiropractic",
    initials: "RC",
    planId: "p1",
    status: "Onboarding",
    contract: { startMonth: "2026-12", months: 12 },
    leadsThisMonth: 0,
    primaryContact: { name: "Dr. Mara Lind", firstName: "Mara", initials: "ML", role: "Owner", email: "mara@riversidechiro.co" },
    supportEmail: "support@championdentists.com",
  },
];
