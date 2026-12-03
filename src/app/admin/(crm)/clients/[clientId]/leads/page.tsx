import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { LeadsScreen } from "@/features/leads";

export const metadata: Metadata = { title: "Client profile · Leads" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/leads">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <LeadsScreen scope={scope} />;
}
