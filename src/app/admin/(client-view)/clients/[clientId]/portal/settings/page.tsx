import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { SettingsScreen } from "@/features/settings";

export const metadata: Metadata = { title: "Client view · Settings" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/settings">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <SettingsScreen scope={scope} />;
}
