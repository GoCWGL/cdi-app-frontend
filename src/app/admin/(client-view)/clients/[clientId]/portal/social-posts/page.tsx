import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { PortalSocialPostsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client view · Social Posts" };

// What the client sees. The admin can comment as Champion; only the client can approve or disapprove.
export default async function Page({ params, searchParams }: PageProps<"/admin/clients/[clientId]/portal/social-posts">) {
  const [{ clientId }, { post }] = await Promise.all([params, searchParams]);
  return <PortalSocialPostsScreen access={await getAdminPortalAccess(clientId)} openPostId={typeof post === "string" ? post : undefined} />;
}
