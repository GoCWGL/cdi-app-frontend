import type { Tone } from "@/components/ui/tone";
import type { DealType } from "./types";

export const dealTypeTone: Record<DealType, Tone> = {
  Coaching: "info",
  Consulting: "violet",
  Course: "teal",
  Retainer: "warning",
};
