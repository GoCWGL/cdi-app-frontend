import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { getProfile, ProfileScreen } from "@/features/profile";

export const metadata: Metadata = { title: "Client profile · Profile" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/profile">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <ProfileScreen profile={await getProfile(scope.clientId)} />;
}
