import type { Tone } from "@/components/ui/tone";
import { ALL_CLIENTS } from "@/features/operations/types";
import { serverGet, serverGetIfAllowed } from "@/lib/api/server";
import type { ClientProgressData, ClientProgressRow, MediaAsset, MediaKind, MediaLibraryData, OnboardingData } from "../types";
import { emptyOnboarding } from "./onboarding";

// TODO(api): the CRM Server has no onboarding endpoint yet, so the page starts empty.
export async function getOnboarding(): Promise<OnboardingData> {
  return emptyOnboarding;
}

/**
 * One row per client, with this month's outreach and the client's lead total
 * (the same number as "All time" on their Leads page).
 */
export async function getClientProgress(): Promise<ClientProgressData> {
  return serverGet<ClientProgressData>("/client-progress");
}

/** One client's row on Client Progress, so their full profile shows the same numbers. Undefined without that area. */
export async function getClientProgressRow(clientId: string): Promise<ClientProgressRow | undefined> {
  return (await serverGetIfAllowed<ClientProgressRow>(`/clients/${encodeURIComponent(clientId)}/progress`)) ?? undefined;
}

type ApiMediaAsset = Omit<MediaAsset, "size" | "added"> & { sizeBytes: number; contentType: string; added: string | null };
type ApiMediaLibrary = {
  storage: { usedBytes: number; breakdown: Record<string, number> };
  folders: { name: string; count: number }[];
  assets: ApiMediaAsset[];
};

/** Storage included with the workspace. */
const TOTAL_GB = 50;
const KINDS: readonly MediaKind[] = ["Video", "Image", "Document", "Audio"];
const FOLDER_TONES: Tone[] = ["primary", "violet", "teal", "amber", "info", "indigo"];

const gb = (bytes: number) => Math.round((bytes / 1024 ** 3) * 10) / 10;

function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

const toAsset = (a: ApiMediaAsset): MediaAsset => ({
  id: a.id,
  name: a.name,
  kind: a.kind,
  clientId: a.clientId,
  client: a.client || (a.clientId === ALL_CLIENTS ? "All clients" : a.clientId === null ? "Internal" : "Removed client"),
  folder: a.folder,
  size: fileSize(a.sizeBytes),
  added: a.added
    ? new Date(a.added).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "—",
});

/** Every media file, with folder counts and storage used. */
export async function getMediaLibrary(): Promise<MediaLibraryData> {
  const data = await serverGet<ApiMediaLibrary>("/media");
  return {
    storage: {
      usedGb: gb(data.storage.usedBytes),
      totalGb: TOTAL_GB,
      breakdown: KINDS.map((kind) => ({ kind, gb: gb(data.storage.breakdown[kind] ?? 0) })).filter((b) => b.gb > 0),
    },
    folders: data.folders.map((f, i) => ({ ...f, tone: FOLDER_TONES[i % FOLDER_TONES.length] })),
    assets: data.assets.map(toAsset),
  };
}

/** One client's marketing files plus ones shared with every client; internal files never reach a portal. */
export async function getClientMedia(clientId: string): Promise<MediaAsset[]> {
  const assets = await serverGet<ApiMediaAsset[]>(`/clients/${encodeURIComponent(clientId)}/media`);
  return assets.map(toAsset);
}
