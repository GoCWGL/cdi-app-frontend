import type { Stage } from "../types";

// The pipeline's stages. Deals start empty until the CRM Server stores them.

export const pipelineStages: Stage[] = [
  { id: "new", name: "New inquiry", tone: "neutral", probability: 20 },
  { id: "discovery", name: "Discovery call", tone: "info", probability: 40 },
  { id: "proposal", name: "Proposal sent", tone: "violet", probability: 60 },
  { id: "negotiation", name: "Negotiation", tone: "primary", probability: 80 },
  { id: "won", name: "Won", tone: "success", probability: 100, isWon: true },
];
