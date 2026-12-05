import type { Deal, PipelineData } from "../types";
import { pipelineStages } from "./stages";

// The CRM Server has no pipeline endpoint yet, so the stages are fixed and there are no deals.
// TODO(api): replace with apiRequest<PipelineData>("/pipelines/{id}") via lib/api.
// The summary figures should come from the CRM Server, not be computed here.
export async function getPipeline(): Promise<PipelineData> {
  const deals: Deal[] = [];
  const probability = new Map(pipelineStages.map((stage) => [stage.id, stage.probability]));
  const wonIds = new Set(pipelineStages.filter((stage) => stage.isWon).map((stage) => stage.id));
  const open = deals.filter((deal) => !wonIds.has(deal.stageId));
  const won = deals.length - open.length;
  const openTotal = open.reduce((sum, deal) => sum + deal.value, 0);
  const weighted = open.reduce((sum, deal) => sum + (deal.value * (probability.get(deal.stageId) ?? 0)) / 100, 0);

  return {
    name: "Sales pipeline",
    stages: pipelineStages,
    deals,
    summary: {
      openTotal,
      weightedForecast: Math.round(weighted),
      averageDeal: open.length ? Math.round(openTotal / open.length) : 0,
      winRate: deals.length ? `${Math.round((won / deals.length) * 100)}%` : "—",
    },
  };
}
