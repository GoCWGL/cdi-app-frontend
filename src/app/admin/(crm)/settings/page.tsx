import type { Metadata } from "next";
import { WorkspaceSettingsScreen } from "@/features/administration";

export const metadata: Metadata = { title: "Settings" };

export default function WorkspaceSettingsPage() {
  return <WorkspaceSettingsScreen />;
}
