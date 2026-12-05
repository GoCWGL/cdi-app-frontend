import type { OnboardingData } from "../types";

// The CRM Server has no onboarding endpoint yet, so no practices are listed.
// The template is the standard launch checklist, not a record.

export const emptyOnboarding: OnboardingData = {
  kpis: [
    { label: "Practices onboarding", value: "0", delta: "—", sub: "in progress", icon: "checkCircle", tone: "primary" },
    { label: "Avg. time to launch", value: "—", delta: "—", sub: "no launches yet", icon: "clock", tone: "info" },
    { label: "Checklist completion", value: "—", delta: "—", sub: "steps done", icon: "checkSquare", tone: "success" },
    { label: "Needs attention", value: "0", delta: "—", sub: "stalled practices", icon: "alert", tone: "warning" },
  ],
  clients: [],
  template: [
    { label: "Kickoff & growth goals", detail: "Lead targets, services to promote, ideal patient", day: "Day 0", icon: "target" },
    { label: "Practice profile & territory", detail: "Offices, service area, what sets them apart", day: "Day 2", icon: "building" },
    { label: "Referral partner map", detail: "Local health providers and businesses to approach", day: "Day 5", icon: "users" },
    { label: "Marketing assets approved", detail: "Brochures, flyers and promotional items", day: "Day 7", icon: "file" },
    { label: "Community event calendar", detail: "Chambers of commerce, health fairs, local groups", day: "Day 10", icon: "calendar" },
    { label: "Portal live & first lead import", detail: "Client sees every lead we generate", day: "Day 14", icon: "upload" },
  ],
  activity: [],
};
