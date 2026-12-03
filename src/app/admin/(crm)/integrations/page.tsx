import type { Metadata } from "next";
import { IntegrationsScreen } from "@/features/administration";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Integrations" };

export default async function IntegrationsPage() {
  await requireSession("admin");
  return <IntegrationsScreen />;
}
