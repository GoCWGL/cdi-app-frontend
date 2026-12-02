import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { ProfileScreen } from "@/features/profile";

export const metadata: Metadata = { title: "Profile" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <ProfileScreen scope={scope} />;
}
