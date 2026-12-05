import type { Tone } from "@/components/ui/tone";
import type { LeadStatus, Office } from "./types";

const statusTones: Record<LeadStatus, Tone> = {
  New: "info",
  Contacted: "violet",
  Booked: "success",
  "No answer": "warning",
  "Not interested": "neutral",
};

const officeTones: Record<Office, Tone> = {
  Downtown: "sky",
  Westside: "violet",
  Northgate: "green",
};

/** Tone for a lead status; custom statuses are neutral. */
export const leadStatusTone = (status: string): Tone => statusTones[status as LeadStatus] ?? "neutral";

/** Tone for an office; custom offices are neutral. */
export const officeTone = (office: string): Tone => officeTones[office as Office] ?? "neutral";
