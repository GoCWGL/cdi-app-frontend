import type { Tone } from "@/components/ui/tone";

export type DealType = "Coaching" | "Consulting" | "Course" | "Retainer";

export type Owner = { initials: string; name: string; tone: Tone };

export type DealActivity = { id: string; what: string; when: string; tone: Tone };

export type Deal = {
  id: string;
  name: string;
  contact: string;
  value: number;
  closeDate: string;
  owner: Owner;
  type: DealType;
  stageId: string;
  activity: DealActivity[];
};

export type Stage = {
  id: string;
  name: string;
  tone: Tone;
  /** Win probability, 0–100. */
  probability: number;
  isWon?: boolean;
};

export type PipelineSummary = {
  openTotal: number;
  weightedForecast: number;
  averageDeal: number;
  winRate: string;
};

export type PipelineData = {
  name: string;
  stages: Stage[];
  deals: Deal[];
  summary: PipelineSummary;
};
