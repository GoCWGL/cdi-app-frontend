import type { Metadata } from "next";
import { AddClientLeadsButton } from "@/features/client-success";
import { getClientProfileAccess } from "@/features/clients";
import { importLeads, LeadsScreen } from "@/features/leads";

export const metadata: Metadata = { title: "Client profile · Leads" };

// The client's portal Leads page inside the admin's profile of them, with Add leads in place of the callback request.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/leads">) {
  const { scope, account } = await getClientProfileAccess((await params).clientId);
  return (
    <LeadsScreen
      scope={scope}
      adminAction={<AddClientLeadsButton clientId={account.id} clientName={account.businessName} onAdd={importLeads} />}
    />
  );
}
