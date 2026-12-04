import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export type OnboardingHealth = "On track" | "At risk" | "Stalled";

export type OnboardingStep = { label: string; done: boolean };

/** A health practice being set up on Champion's outreach and lead-generation service. */
export type OnboardingClient = {
  /** Client account id, used for the portal link and the first lead import. */
  clientId: string;
  practice: string;
  specialty: string;
  contact: string;
  territory: string;
  /** Champion outreach manager. */
  owner: string;
  startedOn: string;
  launchBy: string;
  health: OnboardingHealth;
  nextStep: string;
  steps: OnboardingStep[];
};

export type ActivityEvent = { id: string; who: string; what: string; when: string; tone: Tone };

export type OnboardingTemplateStep = { label: string; detail: string; day: string; icon: IconName };

export type OnboardingData = {
  kpis: KpiItem[];
  clients: OnboardingClient[];
  template: OnboardingTemplateStep[];
  activity: ActivityEvent[];
};

/** How a client's outreach is going. Set by an admin on the client's profile. */
export const progressHealths = ["On track", "Needs attention", "At risk"] as const;
export type ProgressHealth = (typeof progressHealths)[number];

/** One practice's outreach results for the current month. */
export type ClientProgressRow = {
  clientId: string;
  practice: string;
  /** The client's primary contact, the person who uses the portal. */
  contactName: string;
  contactRole: string;
  specialty: string;
  owner: string;
  eventsDone: number;
  eventsTarget: number;
  /** Local health businesses we maintain a relationship with. */
  providerRelationships: number;
  referralPartners: number;
  newPartners: number;
  assetsDelivered: number;
  /** Every lead the client has, all months combined: the All time total on their Leads page. */
  leads: number;
  leadGoal: number;
  converted: number;
  health: ProgressHealth;
};

/** The outreach part of a progress row, kept per client until the API exists. */
export type OutreachStats = Omit<ClientProgressRow, "clientId" | "practice" | "contactName" | "contactRole" | "leads">;

export type ClientProgressData = {
  monthLabel: string;
  clients: ClientProgressRow[];
};

export type MediaKind = "Image" | "Video" | "Document" | "Audio";

export type MediaAsset = {
  id: string;
  name: string;
  kind: MediaKind;
  /** A client id, "all" (in every client's portal), or null (internal, never in a portal). */
  clientId: string | null;
  /** Display name, filled in from the client list. */
  client: string;
  size: string;
  added: string;
  folder: string;
};

export type MediaFolder = { name: string; count: number; tone: Tone };

export type MediaLibraryData = {
  storage: { usedGb: number; totalGb: number; breakdown: { kind: MediaKind; gb: number }[] };
  folders: MediaFolder[];
  assets: MediaAsset[];
};
