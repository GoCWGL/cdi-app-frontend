import type { Metadata } from "next";
import { InvoicesScreen } from "@/features/finance";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage() {
  await requireSession("admin");
  return <InvoicesScreen />;
}
