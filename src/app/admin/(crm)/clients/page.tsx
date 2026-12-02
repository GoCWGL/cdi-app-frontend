import type { Metadata } from "next";
import { ClientsScreen } from "@/features/clients";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return <ClientsScreen />;
}
