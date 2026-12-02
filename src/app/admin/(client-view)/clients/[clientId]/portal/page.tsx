import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { PortalDashboardScreen } from "@/features/portal-dashboard";

export const metadata: Metadata = { title: "Client view · Dashboard" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <PortalDashboardScreen scope={scope} />;
}
