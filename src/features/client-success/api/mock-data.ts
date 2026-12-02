import type { ClientProgressData, MediaLibraryData, OnboardingData, OutreachStats } from "../types";

// Sample data that matches the dashboard's clients. Remove once the API is wired up.

const steps = (doneCount: number) =>
  [
    "Kickoff & growth goals",
    "Practice profile & territory",
    "Referral partner map",
    "Marketing assets approved",
    "Community event calendar",
    "Portal live & first lead import",
  ].map((label, i) => ({ label, done: i < doneCount }));

export const mockOnboarding: OnboardingData = {
  kpis: [
    { label: "Practices onboarding", value: "2", delta: "+1", sub: "this month", icon: "checkCircle", tone: "primary" },
    { label: "Avg. time to launch", value: "14 days", delta: "-3 days", sub: "vs last quarter", icon: "clock", tone: "info" },
    { label: "Checklist completion", value: "50%", delta: "6 of 12", sub: "steps done", icon: "checkSquare", tone: "success" },
    { label: "Needs attention", value: "1", delta: "Stalled", sub: "assets awaiting approval", icon: "alert", tone: "warning" },
  ],
  clients: [
    {
      clientId: "riverside-chiro",
      practice: "Riverside Chiropractic",
      specialty: "Chiropractic",
      contact: "Dr. Mara Lind",
      territory: "Riverside & Eastgate",
      owner: "Alex Morgan",
      startedOn: "Nov 18",
      launchBy: "Dec 2",
      health: "On track",
      nextStep: "Lock December events: Eastgate Chamber mixer and the YMCA wellness fair",
      steps: steps(4),
    },
    {
      clientId: "harbor-family-law",
      practice: "Harbor Family Law",
      specialty: "Family law",
      contact: "Jordan Hale",
      territory: "Harbor District",
      owner: "Jamie Lee",
      startedOn: "Nov 12",
      launchBy: "Nov 28",
      health: "Stalled",
      nextStep: "Brochure and referral flyer still awaiting the client’s approval",
      steps: steps(2),
    },
  ],
  template: [
    { label: "Kickoff & growth goals", detail: "Lead targets, services to promote, ideal patient", day: "Day 0", icon: "target" },
    { label: "Practice profile & territory", detail: "Offices, service area, what sets them apart", day: "Day 2", icon: "building" },
    { label: "Referral partner map", detail: "Local health providers and businesses to approach", day: "Day 5", icon: "users" },
    { label: "Marketing assets approved", detail: "Brochures, flyers and promotional items", day: "Day 7", icon: "file" },
    { label: "Community event calendar", detail: "Chambers of commerce, health fairs, local groups", day: "Day 10", icon: "calendar" },
    { label: "Portal live & first lead import", detail: "Client sees every lead we generate", day: "Day 14", icon: "upload" },
  ],
  activity: [
    { id: "a1", who: "Riverside Chiropractic", what: "approved the new-patient flyer and referral cards", when: "2 hrs ago", tone: "success" },
    { id: "a2", who: "Alex Morgan", what: "mapped 14 referral partner targets for Riverside", when: "Yesterday", tone: "info" },
    { id: "a3", who: "Harbor Family Law", what: "was reminded to review the brochure draft", when: "2 days ago", tone: "warning" },
    { id: "a4", who: "Riverside Chiropractic", what: "completed the practice profile", when: "4 days ago", tone: "teal" },
  ],
};

/**
 * Sample outreach results per client id. Who the practice is, and its lead
 * count, come from the client list so this page matches the Clients page.
 */
export const mockOutreach: Record<string, OutreachStats> = {
  "lakeview-dental": { specialty: "Family dentistry", owner: "Alex Morgan", eventsDone: 3, eventsTarget: 3, providerRelationships: 22, referralPartners: 15, newPartners: 3, assetsDelivered: 4, leadGoal: 40, converted: 13, health: "On track" },
  "northpeak-physio": { specialty: "Physical therapy", owner: "Jamie Lee", eventsDone: 2, eventsTarget: 2, providerRelationships: 17, referralPartners: 12, newPartners: 2, assetsDelivered: 2, leadGoal: 30, converted: 8, health: "On track" },
  "brightwater-pediatrics": { specialty: "Pediatrics", owner: "Alex Morgan", eventsDone: 2, eventsTarget: 2, providerRelationships: 14, referralPartners: 11, newPartners: 1, assetsDelivered: 3, leadGoal: 35, converted: 7, health: "Needs attention" },
  "summit-smiles": { specialty: "Orthodontics", owner: "Jamie Lee", eventsDone: 1, eventsTarget: 2, providerRelationships: 9, referralPartners: 6, newPartners: 1, assetsDelivered: 1, leadGoal: 25, converted: 4, health: "At risk" },
  "harbor-family-law": { specialty: "Family law", owner: "Jamie Lee", eventsDone: 1, eventsTarget: 1, providerRelationships: 4, referralPartners: 2, newPartners: 2, assetsDelivered: 0, leadGoal: 10, converted: 0, health: "Needs attention" },
  "riverside-chiro": { specialty: "Chiropractic", owner: "Alex Morgan", eventsDone: 0, eventsTarget: 2, providerRelationships: 3, referralPartners: 1, newPartners: 1, assetsDelivered: 2, leadGoal: 10, converted: 0, health: "On track" },
};

/** Month-level tiles; "Leads generated" is replaced with the live total. */
export const mockProgressKpis: ClientProgressData["kpis"] = [
  { label: "Leads generated", value: "0", delta: "this month", sub: "across all practices", icon: "userPlus", tone: "primary" },
  { label: "Lead conversion", value: "27%", delta: "+3 pts", sub: "leads → booked patients", icon: "trendUp", tone: "success" },
  { label: "Community events", value: "9", delta: "of 10", sub: "planned this month", icon: "calendar", tone: "info" },
  { label: "Referral partners", value: "46", delta: "+7", sub: "new this month", icon: "link", tone: "violet" },
];

export const mockMediaLibrary: MediaLibraryData = {
  storage: {
    usedGb: 18.4,
    totalGb: 50,
    breakdown: [
      { kind: "Video", gb: 12.1 },
      { kind: "Image", gb: 3.6 },
      { kind: "Document", gb: 1.9 },
      { kind: "Audio", gb: 0.8 },
    ],
  },
  // Folder file counts are worked out from the assets in get-client-success.ts.
  folders: [
    { name: "Print materials", count: 0, tone: "primary" },
    { name: "Event photos", count: 0, tone: "violet" },
    { name: "Videos", count: 0, tone: "teal" },
    { name: "Brand assets", count: 0, tone: "amber" },
  ],
  // clientId: whose marketing asset it is ("all" = every client, null = internal).
  // The client name is looked up from the client list.
  assets: [
    { id: "f1", name: "Lakeview new-patient brochure.pdf", kind: "Document", clientId: "lakeview-dental", client: "", size: "4.2 MB", added: "Nov 24", folder: "Print materials" },
    { id: "f2", name: "Lakeview referral partner cards.pdf", kind: "Document", clientId: "lakeview-dental", client: "", size: "1.1 MB", added: "Nov 20", folder: "Print materials" },
    { id: "f3", name: "Lakeview at the Fall health fair.jpg", kind: "Image", clientId: "lakeview-dental", client: "", size: "3.6 MB", added: "Nov 9", folder: "Event photos" },
    { id: "f4", name: "Northpeak sports clinic flyer.pdf", kind: "Document", clientId: "northpeak-physio", client: "", size: "2.3 MB", added: "Nov 22", folder: "Print materials" },
    { id: "f5", name: "Northpeak patient testimonial.mp4", kind: "Video", clientId: "northpeak-physio", client: "", size: "184 MB", added: "Nov 15", folder: "Videos" },
    { id: "f6", name: "Brightwater health fair booth banner.png", kind: "Image", clientId: "brightwater-pediatrics", client: "", size: "6.4 MB", added: "Nov 26", folder: "Print materials" },
    { id: "f7", name: "Brightwater back-to-school event.jpg", kind: "Image", clientId: "brightwater-pediatrics", client: "", size: "2.9 MB", added: "Sep 2", folder: "Event photos" },
    { id: "f8", name: "Summit Smiles Invisalign promo.mp4", kind: "Video", clientId: "summit-smiles", client: "", size: "96 MB", added: "Nov 12", folder: "Videos" },
    { id: "f9", name: "Riverside new-patient flyer.pdf", kind: "Document", clientId: "riverside-chiro", client: "", size: "1.8 MB", added: "Nov 28", folder: "Print materials" },
    { id: "f10", name: "Harbor Family Law brochure draft.pdf", kind: "Document", clientId: "harbor-family-law", client: "", size: "3.1 MB", added: "Nov 21", folder: "Print materials" },
    { id: "f11", name: "Champion co-branding logo pack.zip", kind: "Image", clientId: "all", client: "", size: "12 MB", added: "Oct 30", folder: "Brand assets" },
    { id: "f12", name: "Community event photo guidelines.pdf", kind: "Document", clientId: "all", client: "", size: "640 KB", added: "Oct 14", folder: "Brand assets" },
    { id: "f13", name: "Outreach manager training.mp4", kind: "Video", clientId: null, client: "", size: "412 MB", added: "Oct 2", folder: "Videos" },
  ],
};
