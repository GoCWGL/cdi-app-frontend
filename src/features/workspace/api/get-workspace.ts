import type { Workspace } from "../types";
import { mockWorkspace } from "./mock-data";

// TODO(api): fetch from the CRM Server through lib/api.
export async function getWorkspace(): Promise<Workspace> {
  return mockWorkspace;
}
