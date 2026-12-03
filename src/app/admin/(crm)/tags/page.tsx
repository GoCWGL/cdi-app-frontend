import type { Metadata } from "next";
import { TagsScreen } from "@/features/operations";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage() {
  await requireSession("admin");
  return <TagsScreen />;
}
