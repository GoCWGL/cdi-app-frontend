import type { ClientAccount } from "../types";
import { mockClients } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/clients", "/clients/{id}").

export async function getClients(): Promise<ClientAccount[]> {
  return mockClients;
}

export async function getClientAccount(clientId: string): Promise<ClientAccount | null> {
  return mockClients.find((client) => client.id === clientId) ?? null;
}
