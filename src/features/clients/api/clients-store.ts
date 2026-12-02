// Server-only: never import this from a Client Component.
import { mockClients, type StoredClient } from "./mock-data";

// TODO(api): TEMPORARY in-memory client list, seeded from the sample clients,
// so admins can add and edit until the CRM Server has client endpoints. It
// lives in this server process only: changes are lost on restart and not
// shared between instances.

const globalStore = globalThis as typeof globalThis & { __clients?: StoredClient[]; __addedClients?: StoredClient[] };
const store: StoredClient[] = (globalStore.__clients ??= [
  // Clients added before this store existed (kept across dev reloads).
  ...(globalStore.__addedClients ?? []),
  ...mockClients.map((c) => ({ ...c, primaryContact: { ...c.primaryContact } })),
]);

export function listStoredClients(): StoredClient[] {
  return store;
}

export function findStoredClient(id: string): StoredClient | undefined {
  return store.find((c) => c.id === id);
}

export function insertClient(client: StoredClient): void {
  store.unshift(client);
}

export function replaceClient(client: StoredClient): void {
  const i = store.findIndex((c) => c.id === client.id);
  if (i !== -1) store[i] = client;
}
