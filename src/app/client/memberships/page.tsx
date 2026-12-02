import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { MembershipsScreen } from "@/features/memberships";

export const metadata: Metadata = { title: "Memberships" };

export default async function Page() {
  const { scope } = await getOwnPortalAccess();
  return <MembershipsScreen scope={scope} />;
}
