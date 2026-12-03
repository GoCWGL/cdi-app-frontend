import type { Metadata } from "next";
import { ClientsScreen } from "@/features/clients";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  await requireSession("admin");
  return <ClientsScreen />;
}
