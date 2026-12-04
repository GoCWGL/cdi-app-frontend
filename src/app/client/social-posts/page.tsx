import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { PortalSocialPostsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Social Posts" };

export default async function Page({ searchParams }: PageProps<"/client/social-posts">) {
  const { post } = await searchParams;
  return <PortalSocialPostsScreen access={await getOwnPortalAccess()} openPostId={typeof post === "string" ? post : undefined} />;
}
