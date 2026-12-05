import { notFound } from "next/navigation";
import type { Tone } from "@/components/ui/tone";
import { getClientAccount } from "@/features/clients/api/get-clients";
import type { LeadsData } from "@/features/leads/types";
import { serverGetIfAllowed } from "@/lib/api/server";
import type { SettingsData } from "../types";
import { settingsDefaults } from "./defaults";

const OFFICE_TONES: Tone[] = ["sky", "violet", "green", "amber", "pink", "teal"];

/**
 * A client's portal settings: the business and primary contact from their
 * account, and their offices from their leads. Preferences are defaults until
 * the CRM Server stores them.
 * TODO(api): replace with apiRequest<SettingsData>("/portal/settings"); saving should be a PATCH.
 */
export async function getSettings(clientId: string): Promise<SettingsData> {
  const id = encodeURIComponent(clientId);
  const [account, leads] = await Promise.all([getClientAccount(clientId), serverGetIfAllowed<LeadsData>(`/clients/${id}/leads`)]);
  if (!account) notFound();
  const contact = account.primaryContact;
  return {
    business: { name: account.businessName, website: "", phone: "", billingEmail: contact.email },
    offices: (leads?.offices ?? []).map((name, i) => ({ name, tone: OFFICE_TONES[i % OFFICE_TONES.length] })),
    ...settingsDefaults,
    team: contact.name ? [{ id: "primary", name: contact.name, email: account.portalLogin?.email ?? contact.email, role: "Owner", tone: "sky" }] : [],
  };
}
