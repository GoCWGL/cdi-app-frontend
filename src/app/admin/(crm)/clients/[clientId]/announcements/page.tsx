import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { AnnouncementsScreen } from "@/features/announcements";

export const metadata: Metadata = { title: "Client profile · Announcements" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/announcements">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <AnnouncementsScreen scope={scope} />;
}
