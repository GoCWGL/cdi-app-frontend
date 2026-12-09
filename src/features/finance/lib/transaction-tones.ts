import type { Tone } from "@/components/ui/tone";
import type { TransactionStatus } from "../types";

export const transactionTone: Record<TransactionStatus, Tone> = {
  Paid: "success",
  Pending: "warning",
  Upcoming: "info",
  Overdue: "danger",
  Draft: "neutral",
  Failed: "danger",
  Refunded: "violet",
  Void: "neutral",
};

/** Shown under "Other" on the overview: rarer states that don't need their own tab. */
export const otherStatuses: readonly TransactionStatus[] = ["Draft", "Failed", "Refunded", "Void"];
