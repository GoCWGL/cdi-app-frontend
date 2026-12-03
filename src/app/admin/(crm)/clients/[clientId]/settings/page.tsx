import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { SettingsScreen } from "@/features/settings";

export const metadata: Metadata = { title: "Client profile · Settings" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/settings">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <SettingsScreen scope={scope} />;
}
