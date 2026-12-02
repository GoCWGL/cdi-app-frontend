import type { Tone } from "@/components/ui/tone";
import type { LeadStatus, Office } from "./types";

export const leadStatusTone: Record<LeadStatus, Tone> = {
  New: "info",
  Contacted: "violet",
  Booked: "success",
  "No answer": "warning",
  "Not interested": "neutral",
};

export const officeTone: Record<Office, Tone> = {
  Downtown: "sky",
  Westside: "violet",
  Northgate: "green",
};
