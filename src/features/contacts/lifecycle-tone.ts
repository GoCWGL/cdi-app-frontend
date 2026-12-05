import type { Tone } from "@/components/ui/tone";
import type { Lifecycle } from "./types";

export const lifecycleTone: Record<Lifecycle, Tone> = {
  Lead: "info",
  Client: "success",
  Student: "teal",
  Prospect: "violet",
  Former: "neutral",
};
