import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { SocialMediaScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client view · Social Media" };

// What the client sees, plus a composer: the admin posts content here for the client.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/social-media">) {
  return <SocialMediaScreen access={await getAdminPortalAccess((await params).clientId)} />;
}
