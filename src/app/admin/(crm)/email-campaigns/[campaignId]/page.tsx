import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailDesigner, getEmailCampaign } from "@/features/marketing";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Email designer" };

export default async function EmailCampaignPage({ params }: PageProps<"/admin/email-campaigns/[campaignId]">) {
  await requireSession("admin");
  const data = await getEmailCampaign((await params).campaignId);
  if (!data) notFound();
  return <EmailDesigner {...data} />;
}
