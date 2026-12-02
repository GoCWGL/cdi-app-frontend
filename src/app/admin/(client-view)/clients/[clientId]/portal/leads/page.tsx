import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { LeadsScreen } from "@/features/leads";

export const metadata: Metadata = { title: "Client view · Leads" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/leads">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <LeadsScreen scope={scope} />;
}
