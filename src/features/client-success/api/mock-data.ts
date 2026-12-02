import type { ClientProgressData, MediaLibraryData, OnboardingData } from "../types";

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

export const mockClientProgress: ClientProgressData = {
  monthLabel: "November 2026",
  kpis: [
    { label: "Leads generated", value: "118", delta: "+14%", sub: "vs October", icon: "userPlus", tone: "primary" },
    { label: "Lead conversion", value: "27%", delta: "+3 pts", sub: "leads → booked patients", icon: "trendUp", tone: "success" },
    { label: "Community events", value: "9", delta: "of 10", sub: "planned this month", icon: "calendar", tone: "info" },
    { label: "Referral partners", value: "46", delta: "+7", sub: "new this month", icon: "link", tone: "violet" },
  ],
  clients: [
    { clientId: "lakeview-dental", practice: "Lakeview Dental Group", specialty: "Family dentistry · 3 offices", owner: "Alex Morgan", eventsDone: 3, eventsTarget: 3, providerRelationships: 22, referralPartners: 15, newPartners: 3, assetsDelivered: 4, leads: 42, leadGoal: 40, converted: 13, health: "On track" },
    { clientId: "northpeak-physio", practice: "Northpeak Physiotherapy", specialty: "Physical therapy · 2 offices", owner: "Jamie Lee", eventsDone: 2, eventsTarget: 2, providerRelationships: 17, referralPartners: 12, newPartners: 2, assetsDelivered: 2, leads: 27, leadGoal: 30, converted: 8, health: "On track" },
    { clientId: "brightwater-pediatrics", practice: "Brightwater Pediatrics", specialty: "Pediatrics · 2 offices", owner: "Alex Morgan", eventsDone: 2, eventsTarget: 2, providerRelationships: 14, referralPartners: 11, newPartners: 1, assetsDelivered: 3, leads: 31, leadGoal: 35, converted: 7, health: "Needs attention" },
    { clientId: "summit-smiles", practice: "Summit Smiles Orthodontics", specialty: "Orthodontics · 1 office", owner: "Jamie Lee", eventsDone: 1, eventsTarget: 2, providerRelationships: 9, referralPartners: 6, newPartners: 1, assetsDelivered: 1, leads: 18, leadGoal: 25, converted: 4, health: "At risk" },
    { clientId: "harbor-family-law", practice: "Harbor Family Law", specialty: "Family law · onboarding", owner: "Jamie Lee", eventsDone: 1, eventsTarget: 1, providerRelationships: 4, referralPartners: 2, newPartners: 2, assetsDelivered: 0, leads: 0, leadGoal: 10, converted: 0, health: "Needs attention" },
  ],
  events: [
    { id: "e1", title: "Eastgate Chamber of Commerce mixer", host: "Eastgate Chamber", date: "Dec 3", practice: "Riverside Chiropractic", tone: "primary" },
    { id: "e2", title: "Winter family health fair", host: "Lakeview Community Center", date: "Dec 6", practice: "Lakeview Dental Group", tone: "teal" },
    { id: "e3", title: "Back-to-sport injury talk", host: "Northpeak Runners Club", date: "Dec 9", practice: "Northpeak Physiotherapy", tone: "violet" },
    { id: "e4", title: "Local business breakfast", host: "Summit Business Alliance", date: "Dec 12", practice: "Summit Smiles Orthodontics", tone: "info" },
  ],
  milestones: [
    { id: "m1", client: "Lakeview Dental", title: "beat its lead goal: 42 of 40", when: "Today", tone: "success" },
    { id: "m2", client: "Northpeak Physio", title: "signed a referral partnership with CoreFit Gym", when: "Yesterday", tone: "violet" },
    { id: "m3", client: "Brightwater Pediatrics", title: "opportunity: two new daycares opening nearby", when: "3 days ago", tone: "primary" },
    { id: "m4", client: "Summit Smiles", title: "received 500 promotional water bottles for events", when: "5 days ago", tone: "info" },
  ],
};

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
  folders: [
    { name: "Program materials", count: 48, tone: "primary" },
    { name: "Session recordings", count: 112, tone: "violet" },
    { name: "Worksheets", count: 36, tone: "teal" },
    { name: "Brand assets", count: 24, tone: "amber" },
  ],
  assets: [
    { id: "f1", name: "Leadership Foundations — Module 1.mp4", kind: "Video", size: "412 MB", added: "Nov 24", folder: "Program materials" },
    { id: "f2", name: "Goal-setting worksheet.pdf", kind: "Document", size: "1.2 MB", added: "Nov 23", folder: "Worksheets" },
    { id: "f3", name: "Welcome banner.png", kind: "Image", size: "840 KB", added: "Nov 22", folder: "Brand assets" },
    { id: "f4", name: "Maya Chen — Session 5.mp4", kind: "Video", size: "286 MB", added: "Nov 19", folder: "Session recordings" },
    { id: "f5", name: "Morning focus meditation.mp3", kind: "Audio", size: "18 MB", added: "Nov 18", folder: "Program materials" },
    { id: "f6", name: "360° feedback template.docx", kind: "Document", size: "96 KB", added: "Nov 17", folder: "Worksheets" },
    { id: "f7", name: "Coach headshot — Alex.jpg", kind: "Image", size: "2.4 MB", added: "Nov 15", folder: "Brand assets" },
    { id: "f8", name: "Quarterly strategy deck.pdf", kind: "Document", size: "6.8 MB", added: "Nov 14", folder: "Program materials" },
    { id: "f9", name: "Testimonial — Aisha Bello.mp4", kind: "Video", size: "154 MB", added: "Nov 12", folder: "Brand assets" },
    { id: "f10", name: "Course cover — Founder Track.png", kind: "Image", size: "1.1 MB", added: "Nov 10", folder: "Brand assets" },
    { id: "f11", name: "Values exercise.pdf", kind: "Document", size: "640 KB", added: "Nov 8", folder: "Worksheets" },
    { id: "f12", name: "Podcast interview — Ep. 14.mp3", kind: "Audio", size: "42 MB", added: "Nov 5", folder: "Program materials" },
  ],
};
