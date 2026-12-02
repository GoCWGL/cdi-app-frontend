import type { ClientAccount } from "../types";

// Sample client accounts. IDs match the temporary users in lib/auth/mock-users.ts.
// Every portal currently shows the same sample leads/announcements data.

export const mockClients: ClientAccount[] = [
  {
    id: "lakeview-dental",
    displayName: "Lakeview Dental",
    businessName: "Lakeview Dental Group",
    initials: "LD",
    plan: "Growth CRM",
    status: "Active",
    offices: 3,
    leadsThisMonth: 42,
    primaryContact: { name: "Dr. Dana Reyes", firstName: "Dana", initials: "DR", role: "Owner", email: "dana@lakeviewdental.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "northpeak-physio",
    displayName: "Northpeak Physio",
    businessName: "Northpeak Physiotherapy",
    initials: "NP",
    plan: "Growth CRM",
    status: "Active",
    offices: 2,
    leadsThisMonth: 27,
    primaryContact: { name: "Sam Patel", firstName: "Sam", initials: "SP", role: "Clinic director", email: "sam@northpeakphysio.co" },
    supportEmail: "support@championdentists.com",
  },
  {
    id: "harbor-family-law",
    displayName: "Harbor Family Law",
    businessName: "Harbor Family Law LLP",
    initials: "HF",
    plan: "Premium CRM",
    status: "Onboarding",
    offices: 1,
    leadsThisMonth: 9,
    primaryContact: { name: "Jordan Hale", firstName: "Jordan", initials: "JH", role: "Managing partner", email: "jordan@harborfamilylaw.co" },
    supportEmail: "support@championdentists.com",
  },
];
