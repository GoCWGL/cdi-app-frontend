import type { Metadata } from "next";
import { getClientProfileAccess } from "@/features/clients";
import { SocialMediaScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Client profile · Social Media" };

// The client's Social Media page inside their profile; the admin can post from here too.
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/social-media">) {
  return <SocialMediaScreen access={await getClientProfileAccess((await params).clientId)} />;
}
