import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { MembershipsScreen } from "@/features/memberships";

export const metadata: Metadata = { title: "Client view · Memberships" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/memberships">) {
  const { scope } = await getAdminPortalAccess((await params).clientId);
  return <MembershipsScreen scope={scope} />;
}
