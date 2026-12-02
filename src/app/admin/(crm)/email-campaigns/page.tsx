import type { Metadata } from "next";
import { EmailCampaignsScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "Email Campaigns" };

export default function EmailCampaignsPage() {
  return <EmailCampaignsScreen />;
}
