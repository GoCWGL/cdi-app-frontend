import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";
import type { DocKind, DocStatus } from "../types";

/** Shared by the admin Documents page and the client portal's Documents page. */
export const docStatusTone: Record<DocStatus, Tone> = { Signed: "success", "Awaiting signature": "warning", Viewed: "info", Draft: "neutral" };

export const docKindMeta: Record<DocKind, { icon: IconName; tone: Tone }> = {
  Agreement: { icon: "edit", tone: "primary" },
  Proposal: { icon: "briefcase", tone: "violet" },
  Intake: { icon: "clipboard", tone: "teal" },
  Template: { icon: "copy", tone: "neutral" },
  Policy: { icon: "shield", tone: "info" },
};

export const needsSignature = (status: DocStatus) => status === "Awaiting signature" || status === "Viewed";
