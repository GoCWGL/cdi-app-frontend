import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { PortalIntegrationsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client view · Integrations" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/integrations">) {
  return <PortalIntegrationsScreen access={await getAdminPortalAccess((await params).clientId)} />;
}
