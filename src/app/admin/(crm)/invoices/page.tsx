import type { Metadata } from "next";
import { InvoicesScreen } from "@/features/finance";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return <InvoicesScreen />;
}
