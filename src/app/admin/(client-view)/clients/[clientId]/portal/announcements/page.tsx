import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { AnnouncementsScreen } from "@/features/announcements";

export const metadata: Metadata = { title: "Client view · Announcements" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/announcements">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <AnnouncementsScreen scope={scope} isAdminView />;
}
