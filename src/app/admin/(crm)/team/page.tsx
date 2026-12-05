import type { Metadata } from "next";
import { TeamScreen } from "@/features/administration";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Team Members" };

export default async function TeamPage() {
  const session = await requireSession("admin");
  return <TeamScreen currentUserId={session.userId} />;
}
