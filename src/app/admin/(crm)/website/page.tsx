import type { Metadata } from "next";
import { WebsiteScreen } from "@/features/operations";

export const metadata: Metadata = { title: "Pages & Website" };

export default function WebsitePage() {
  return <WebsiteScreen />;
}
