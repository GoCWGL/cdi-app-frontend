import type { Metadata } from "next";
import { PackagesScreen } from "@/features/packages";

export const metadata: Metadata = { title: "Growth vs Premium" };

export default function PackagesPage() {
  return <PackagesScreen />;
}
