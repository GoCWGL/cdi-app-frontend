import type { PipelineData } from "../types";
import { mockDeals, mockStages } from "./mock-data";

// TODO(api): replace with apiRequest<PipelineData>("/pipelines/{id}") via lib/api.
// The summary figures should come from the CRM Server, not be computed here.
export async function getPipeline(): Promise<PipelineData> {
  const probability = new Map(mockStages.map((stage) => [stage.id, stage.probability]));
  const wonIds = new Set(mockStages.filter((stage) => stage.isWon).map((stage) => stage.id));
  const open = mockDeals.filter((deal) => !wonIds.has(deal.stageId));
  const openTotal = open.reduce((sum, deal) => sum + deal.value, 0);
  const weighted = open.reduce((sum, deal) => sum + (deal.value * (probability.get(deal.stageId) ?? 0)) / 100, 0);

  return {
    name: "Coaching Sales",
    stages: mockStages,
    deals: mockDeals,
    summary: {
      openTotal,
      weightedForecast: Math.round(weighted),
      averageDeal: Math.round(openTotal / open.length),
      winRate: "34%",
    },
  };
}
