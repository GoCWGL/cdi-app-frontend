import { getClients } from "@/features/clients/api/get-clients";
import { ALL_CLIENTS } from "@/features/operations/types";
import { today } from "@/lib/time/today";
import type { ClientProgressData, ClientProgressRow, MediaAsset, MediaLibraryData, OnboardingData, OutreachStats } from "../types";
import { getSetHealth } from "./health-store";
import { mockMediaLibrary, mockOnboarding, mockOutreach } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/onboarding", "/client-progress", "/media").

export async function getOnboarding(): Promise<OnboardingData> {
  return mockOnboarding;
}

/** A client added in the app has no outreach yet; its goal and health are set later. */
const noOutreach: OutreachStats = {
  specialty: "New client",
  owner: "Unassigned",
  eventsDone: 0,
  eventsTarget: 0,
  providerRelationships: 0,
  referralPartners: 0,
  newPartners: 0,
  assetsDelivered: 0,
  leadGoal: 0,
  converted: 0,
  health: "Needs attention",
};

/**
 * One row per client on the Clients page, in the same order and with the same
 * name. Lead counts come from the client's leads, so they match their Leads page.
 */
export async function getClientProgress(): Promise<ClientProgressData> {
  const clients = await getClients();
  const rows: ClientProgressRow[] = clients.map((client) => {
    const outreach = mockOutreach[client.id] ?? noOutreach;
    return {
      ...outreach,
      specialty: client.status === "Onboarding" ? `${outreach.specialty} · onboarding` : outreach.specialty,
      clientId: client.id,
      practice: client.businessName,
      contactName: client.primaryContact.name,
      contactRole: client.primaryContact.role,
      // Set by an admin on the client's profile; until then, the sample value.
      health: getSetHealth(client.id) ?? outreach.health,
      // Same as "All time" on the client's Leads page.
      leads: client.totalLeads,
      converted: Math.min(outreach.converted, client.totalLeads),
    };
  });

  const monthLabel = (await today()).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return { monthLabel, clients: rows };
}

/** One client's row on Client Progress, so their full profile shows the same numbers. */
export async function getClientProgressRow(clientId: string): Promise<ClientProgressRow | undefined> {
  const { clients } = await getClientProgress();
  return clients.find((row) => row.clientId === clientId);
}

/** Every media file, with client names from the client list and folder counts from the files. */
export async function getMediaLibrary(): Promise<MediaLibraryData> {
  const names = new Map(clientsById(await getClients()));
  const assets = mockMediaLibrary.assets.map((a) => ({
    ...a,
    client: a.clientId === ALL_CLIENTS ? "All clients" : a.clientId === null ? "Internal" : (names.get(a.clientId) ?? "Removed client"),
  }));
  const folders = mockMediaLibrary.folders.map((f) => ({ ...f, count: assets.filter((a) => a.folder === f.name).length }));
  return { ...mockMediaLibrary, folders, assets };
}

/** One client's marketing files plus ones shared with every client; internal files never reach a portal. */
export async function getClientMedia(clientId: string): Promise<MediaAsset[]> {
  const { assets } = await getMediaLibrary();
  return assets.filter((a) => a.clientId === clientId || a.clientId === ALL_CLIENTS);
}

const clientsById = (clients: { id: string; businessName: string }[]) => clients.map((c) => [c.id, c.businessName] as const);
