import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { PortalMarketingScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "Client profile · Marketing" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/marketing">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <PortalMarketingScreen scope={scope} />;
}
