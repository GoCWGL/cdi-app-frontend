import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { PortalDashboardScreen } from "@/features/portal-dashboard";

export const metadata: Metadata = { title: "Client profile · Dashboard" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/dashboard">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <PortalDashboardScreen scope={scope} />;
}
