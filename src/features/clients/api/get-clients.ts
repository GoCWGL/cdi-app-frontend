import { serverGet, serverGetOrNull } from "@/lib/api/server";
import type { ClientAccount } from "../types";

/** Every client account, newest first, with its plan name and lead total (admin only). */
export async function getClients(): Promise<ClientAccount[]> {
  return serverGet<ClientAccount[]>("/clients");
}

/**
 * One client account, or null when it doesn't exist. A client user can only
 * read their own; the CRM Server answers 404 for anyone else's.
 */
export async function getClientAccount(clientId: string): Promise<ClientAccount | null> {
  return serverGetOrNull<ClientAccount>(`/clients/${encodeURIComponent(clientId)}`);
}
