import type { Metadata } from "next";
import { CalendarScreen } from "@/features/operations";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  await requireSession("admin");
  return <CalendarScreen />;
}
