import type { Metadata } from "next";
import { WebsiteScreen } from "@/features/operations";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Pages & Website" };

export default async function WebsitePage() {
  await requireSession("admin");
  return <WebsiteScreen />;
}
