import type { Metadata } from "next";
import { getAdminPortalAccess } from "@/features/clients";
import { SocialAccountsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client view · Social Accounts" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/social-accounts">) {
  return <SocialAccountsScreen access={await getAdminPortalAccess((await params).clientId)} />;
}
