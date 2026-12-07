import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { SocialAccountsScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Social Accounts" };

export default async function Page() {
  return <SocialAccountsScreen access={await getOwnPortalAccess()} />;
}
