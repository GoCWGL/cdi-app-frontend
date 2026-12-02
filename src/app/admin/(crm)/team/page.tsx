import type { Metadata } from "next";
import { TeamScreen } from "@/features/administration";

export const metadata: Metadata = { title: "Team Members" };

export default function TeamPage() {
  return <TeamScreen />;
}
