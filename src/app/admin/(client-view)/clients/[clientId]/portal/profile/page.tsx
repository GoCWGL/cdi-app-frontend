import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { getProfile, ProfileScreen } from "@/features/profile";

export const metadata: Metadata = { title: "Client view · Profile" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/profile">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <ProfileScreen profile={await getProfile(scope.clientId)} />;
}
