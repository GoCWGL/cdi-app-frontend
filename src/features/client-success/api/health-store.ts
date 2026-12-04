// Server-only: never import this from a Client Component.
import type { ProgressHealth } from "../types";

// TODO(api): TEMPORARY in-memory store for the health an admin sets on a
// client's profile, until the CRM Server stores it. It lives in this server
// process only: it is lost on restart and not shared between instances.

type Store = Map<string, ProgressHealth>;

const globalStore = globalThis as typeof globalThis & { __clientHealth?: Store };
const store: Store = (globalStore.__clientHealth ??= new Map());

/** The health an admin set for this client, if any. */
export function getSetHealth(clientId: string): ProgressHealth | undefined {
  return store.get(clientId);
}

export function setHealth(clientId: string, health: ProgressHealth): void {
  store.set(clientId, health);
}
