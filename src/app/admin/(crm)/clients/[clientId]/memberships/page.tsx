import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { MembershipsScreen } from "@/features/memberships";

export const metadata: Metadata = { title: "Client profile · Memberships" };

// The same page the client sees in their portal, inside the admin's profile of them.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/memberships">) {
  const { scope } = await getClientProfileAccess((await params).clientId);
  return <MembershipsScreen scope={scope} />;
}
