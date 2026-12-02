import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { PortalMarketingScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "Marketing" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <PortalMarketingScreen scope={scope} />;
}
