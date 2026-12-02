import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { AnnouncementsScreen } from "@/features/announcements";

export const metadata: Metadata = { title: "Announcements" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <AnnouncementsScreen scope={scope} />;
}
