import type { Metadata } from "next";
import { RolesScreen } from "@/features/administration";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Roles & Permissions" };

export default async function RolesPage() {
  await requireSession("admin");
  return <RolesScreen />;
}
