import type { Metadata } from "next";
import { getOwnPortalAccess } from "@/features/clients";
import { SocialMediaScreen } from "@/features/social-posts";

export const metadata: Metadata = { title: "Social Media" };

export default async function Page() {
  return <SocialMediaScreen access={await getOwnPortalAccess()} />;
}
