import type { Metadata } from "next";
import { OnboardingScreen } from "@/features/client-success";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Onboarding" };

export default async function OnboardingPage() {
  await requireSession("admin");
  return <OnboardingScreen />;
}
