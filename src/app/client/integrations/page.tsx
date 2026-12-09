import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { PortalIntegrationsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Integrations" };

export default async function Page() {
  return <PortalIntegrationsScreen access={await getOwnPortalAccess()} />;
}
