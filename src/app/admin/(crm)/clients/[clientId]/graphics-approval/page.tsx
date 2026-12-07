import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { ClientSocialPostsTab } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client profile · Graphics Approval" };

// The admin's editable board of this client's posts, inside their profile.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/graphics-approval">) {
  const { account } = await getClientProfileAccess((await params).clientId);
  return <ClientSocialPostsTab clientId={account.id} />;
}
