import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { LeadsScreen } from "@/features/leads";

export const metadata: Metadata = { title: "Leads" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <LeadsScreen scope={scope} />;
}
