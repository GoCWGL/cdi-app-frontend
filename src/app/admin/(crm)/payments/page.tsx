import type { Metadata } from "next";
import { PaymentsScreen } from "@/features/finance";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return <PaymentsScreen />;
}
