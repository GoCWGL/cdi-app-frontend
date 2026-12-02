// TODO(api): replace with Zod schemas once the CRM Server's client endpoints exist.

export type ClientStatus = "Active" | "Onboarding";

/** A Champion Dentists & Doctors client business and the person who uses its portal. */
export type ClientAccount = {
  id: string;
  /** Short name shown in the portal nav. */
  displayName: string;
  /** Full business name used in copy. */
  businessName: string;
  initials: string;
  plan: string;
  status: ClientStatus;
  offices: number;
  leadsThisMonth: number;
  primaryContact: {
    name: string;
    firstName: string;
    initials: string;
    role: string;
    email: string;
  };
  supportEmail: string;
};
