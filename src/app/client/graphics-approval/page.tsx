import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { PortalSocialPostsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Graphics Approval" };

export default async function Page({ searchParams }: PageProps<"/client/graphics-approval">) {
  const { post } = await searchParams;
  return <PortalSocialPostsScreen access={await getOwnPortalAccess()} openPostId={typeof post === "string" ? post : undefined} />;
}
