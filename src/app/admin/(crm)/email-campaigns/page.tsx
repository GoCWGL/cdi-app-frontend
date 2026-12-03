import type { Metadata } from "next";
import { EmailCampaignsScreen } from "@/features/marketing";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Email Campaigns" };

export default async function EmailCampaignsPage() {
  await requireSession("admin");
  return <EmailCampaignsScreen />;
}
