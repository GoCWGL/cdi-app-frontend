import type { Metadata } from "next";
import { RolesScreen } from "@/features/administration";

export const metadata: Metadata = { title: "Roles & Permissions" };

export default function RolesPage() {
  return <RolesScreen />;
}
