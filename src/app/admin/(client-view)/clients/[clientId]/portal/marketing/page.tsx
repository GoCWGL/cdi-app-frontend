import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { PortalMarketingScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "Client view · Marketing" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/marketing">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <PortalMarketingScreen scope={scope} />;
}
