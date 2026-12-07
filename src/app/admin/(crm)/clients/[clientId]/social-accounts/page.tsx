import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { SocialAccountsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client profile · Social Accounts" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/social-accounts">) {
  return <SocialAccountsScreen access={await getClientProfileAccess((await params).clientId)} />;
}
