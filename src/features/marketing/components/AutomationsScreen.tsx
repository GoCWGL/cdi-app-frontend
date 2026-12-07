import { getAutomations } from "../api/get-marketing";
import { AutomationsWorkspace } from "./AutomationsWorkspace";

/** Trigger → action workflows that run follow-ups automatically. */
export async function AutomationsScreen() {
  return <AutomationsWorkspace {...await getAutomations()} />;
}
