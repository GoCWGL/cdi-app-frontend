import type { Tone } from "@/components/ui/tone";
import type { Lifecycle } from "./types";

export const lifecycleTone: Record<Lifecycle, Tone> = {
  Lead: "info",
  Client: "success",
  Student: "teal",
  Prospect: "violet",
  Former: "neutral",
};

/** Score bar color: strong (80+), medium (60+), weak. */
export function scoreColor(score: number): string {
  if (score >= 80) return "var(--tone-success-solid)";
  if (score >= 60) return "var(--color-primary)";
  return "var(--color-text-disabled)";
}
