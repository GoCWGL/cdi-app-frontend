import type { Metadata } from "next";
import { PaymentsScreen } from "@/features/finance";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage() {
  await requireSession("admin");
  return <PaymentsScreen />;
}
