// Server-only: never import this from a Client Component.

// TODO(api): TEMPORARY in-memory record of which announcements each client
// marked as read, until the CRM Server stores it. Lost on restart and not
// shared between instances.

type Store = Map<string, Set<string>>;

const globalStore = globalThis as typeof globalThis & { __announcementReads?: Store };
const store: Store = (globalStore.__announcementReads ??= new Map());

export function readAnnouncementIds(clientId: string): ReadonlySet<string> {
  return store.get(clientId) ?? new Set();
}

export function markAnnouncementIdsRead(clientId: string, ids: readonly string[]): void {
  const set = store.get(clientId) ?? new Set<string>();
  ids.forEach((id) => set.add(id));
  store.set(clientId, set);
}
