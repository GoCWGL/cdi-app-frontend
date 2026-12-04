import type { Metadata } from "next";
import { SocialPostsScreen } from "@/features/social-posts";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Social Posts" };

export default async function SocialPostsPage() {
  await requireSession("admin");
  return <SocialPostsScreen />;
}
