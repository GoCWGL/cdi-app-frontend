import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { SettingsScreen } from "@/features/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <SettingsScreen scope={scope} />;
}
