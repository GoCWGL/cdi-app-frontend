import type { Metadata } from "next";
import { WorkspaceSettingsScreen } from "@/features/administration";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Settings" };

export default async function WorkspaceSettingsPage() {
  await requireSession("admin");
  return <WorkspaceSettingsScreen />;
}
