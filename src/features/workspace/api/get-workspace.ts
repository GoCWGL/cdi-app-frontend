import type { Workspace } from "../types";
import { championWorkspace } from "./workspace";

// TODO(api): fetch from the CRM Server through lib/api.
export async function getWorkspace(): Promise<Workspace> {
  return championWorkspace;
}
