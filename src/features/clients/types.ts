// TODO(api): replace with Zod schemas once the CRM Server's client endpoints exist.

export const clientStatuses = ["Onboarding", "Active", "Inactive"] as const;
export type ClientStatus = (typeof clientStatuses)[number];

/** A Champion Dentists & Doctors client business and the person who uses its portal. */
export type ClientAccount = {
  id: string;
  /** Short name shown in the portal nav. */
  displayName: string;
  /** Full business name used in copy. */
  businessName: string;
  initials: string;
  /** Product id of the client's outreach package in Finance → Products & Packages. */
  planId: string;
  /** That package's name, looked up from the product so a rename shows everywhere. */
  plan: string;
  status: ClientStatus;
  /** Service contract: first month ("2026-03") and length. Null when none is set. */
  contract: { startMonth: string; months: number } | null;
  /** Every lead the client has, all months combined, including those an admin added or imported. */
  totalLeads: number;
  primaryContact: {
    name: string;
    firstName: string;
    initials: string;
    role: string;
    email: string;
  };
  supportEmail: string;
  /**
   * The primary contact's portal sign-in. Null until an admin emails them a
   * login; sentAt is null for logins that were set up another way.
   */
  portalLogin: { email: string; sentAt: string | null } | null;
};

/** What the admin enters to create or edit a client. */
export type ClientInput = {
  businessName: string;
  displayName: string;
  planId: string;
  status: string;
  /** "2026-03" */
  contractStart: string;
  /** Length in months, as a string from the select. */
  contractMonths: string;
  contactName: string;
  contactRole: string;
  contactEmail: string;
};

export type ClientResult = { ok: true; clientId: string; businessName: string } | { ok: false; error: string };

export type PortalLoginResult = { ok: true; email: string; sentAt: string } | { ok: false; error: string };
