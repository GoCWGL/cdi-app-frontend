import { notFound } from "next/navigation";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { getSession } from "@/lib/auth/session";
import type { ProfileData } from "../types";
import { getMyProfile } from "./get-my-profile";
import { TIME_ZONES } from "./profile-defaults";

/**
 * A client portal profile. The client sees their own account from the CRM
 * Server; an admin viewing the portal sees the client's primary contact (their
 * devices and settings stay private to them).
 */
export async function getProfile(clientId: string): Promise<ProfileData> {
  const [session, account] = await Promise.all([getSession(), getClientAccount(clientId)]);
  if (!account) notFound();
  if (session?.role === "client") {
    return getMyProfile({ businessName: account.businessName, role: account.primaryContact.role || "Owner" });
  }
  const contact = account.primaryContact;
  const [firstName = "", ...rest] = contact.name.replace(/^(Dr|Mr|Mrs|Ms)\.\s+/, "").split(/\s+/);
  return {
    firstName,
    lastName: rest.join(" "),
    displayName: contact.name,
    initials: contact.initials,
    role: contact.role,
    businessName: account.businessName,
    email: account.portalLogin?.email ?? contact.email,
    phone: "",
    jobTitle: contact.role,
    timeZone: TIME_ZONES[0],
    timeZones: TIME_ZONES,
    twoFactorEnabled: false,
    memberSince: "—",
    sessions: [],
  };
}
