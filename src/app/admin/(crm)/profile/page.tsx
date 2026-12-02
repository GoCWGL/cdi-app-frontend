import type { Metadata } from "next";
import { getAdminProfile, ProfileScreen } from "@/features/profile";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await requireSession("admin");
  return <ProfileScreen profile={await getAdminProfile(session)} />;
}
