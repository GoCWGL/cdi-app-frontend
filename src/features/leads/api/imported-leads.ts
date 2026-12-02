// Server-only: never import this from a Client Component.
import type { Lead } from "../types";

// TODO(api): TEMPORARY in-memory store for leads an admin imports, keyed by
// client id, until the CRM Server has a lead import endpoint. It lives in this
// server process only: it is lost on restart and not shared between instances.

type Store = Map<string, Lead[]>;

const globalStore = globalThis as typeof globalThis & { __importedLeads?: Store };
const store: Store = (globalStore.__importedLeads ??= new Map());

export function getImportedLeads(clientId: string): Lead[] {
  return store.get(clientId) ?? [];
}

export function addImportedLeads(clientId: string, leads: Lead[]): void {
  store.set(clientId, [...leads, ...getImportedLeads(clientId)]);
}
