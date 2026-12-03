import type { Metadata } from "next";
import { AutomationsScreen } from "@/features/marketing";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Automations" };

export default async function AutomationsPage() {
  await requireSession("admin");
  return <AutomationsScreen />;
}
