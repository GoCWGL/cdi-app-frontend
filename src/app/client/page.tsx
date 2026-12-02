import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { PortalDashboardScreen } from "@/features/portal-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <PortalDashboardScreen scope={scope} />;
}
