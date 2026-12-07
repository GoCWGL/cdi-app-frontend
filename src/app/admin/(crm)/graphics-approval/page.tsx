import type { Metadata } from "next";
import { SocialPostsScreen } from "@/features/social-posts";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Graphics Approval" };

export default async function SocialPostsPage() {
  await requireSession("admin");
  return <SocialPostsScreen />;
}
