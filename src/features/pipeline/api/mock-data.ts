import type { Deal, DealType, Owner, Stage } from "../types";

// Sample data from the design. Remove once the API is wired up.

const owners: Record<string, Owner> = {
  AR: { initials: "AR", name: "Alex Rivera", tone: "indigo" },
  JL: { initials: "JL", name: "Jamie Lee", tone: "green" },
  TM: { initials: "TM", name: "Taylor Morgan", tone: "pink" },
};

export const mockStages: Stage[] = [
  { id: "new", name: "New inquiry", tone: "neutral", probability: 20 },
  { id: "discovery", name: "Discovery call", tone: "info", probability: 40 },
  { id: "proposal", name: "Proposal sent", tone: "violet", probability: 60 },
  { id: "negotiation", name: "Negotiation", tone: "primary", probability: 80 },
  { id: "won", name: "Won", tone: "success", probability: 100, isWon: true },
];

type Row = [name: string, contact: string, value: number, close: string, owner: string, type: DealType];

const rows: Record<string, Row[]> = {
  new: [
    ["Executive coaching 1:1", "Jordan Ellis", 4500, "Dec 18", "AR", "Coaching"],
    ["Team workshop series", "Lumen Health", 6000, "Jan 9", "JL", "Consulting"],
    ["Founder course bundle", "Rosa Diaz", 1200, "Dec 12", "TM", "Course"],
  ],
  discovery: [
    ["Leadership program", "Brightline Labs", 7500, "Dec 20", "AR", "Coaching"],
    ["Sales process audit", "Harbor & Co.", 5200, "Jan 6", "JL", "Consulting"],
    ["Group coaching seat", "Devon Park", 2400, "Dec 15", "TM", "Coaching"],
  ],
  proposal: [
    ["Growth Accelerator", "Priya Nair", 9000, "Dec 10", "AR", "Coaching"],
    ["Ops strategy sprint", "Fieldstone Group", 6800, "Dec 22", "JL", "Consulting"],
  ],
  negotiation: [
    ["Quarterly advisory retainer", "Northpeak Consulting", 8500, "Dec 5", "AR", "Retainer"],
    ["Executive team coaching", "Vela Studio", 11000, "Dec 14", "TM", "Coaching"],
  ],
  won: [
    ["Mastermind enrollment", "Sam Okafor", 3600, "Nov 21", "JL", "Coaching"],
    ["Brand positioning project", "Corala Foods", 7200, "Nov 18", "AR", "Consulting"],
  ],
};

export const mockDeals: Deal[] = mockStages.flatMap((stage) =>
  rows[stage.id].map(([name, contact, value, closeDate, ownerId, type], i) => {
    const owner = owners[ownerId];
    const id = `${stage.id}-${i}`;
    return {
      id,
      name,
      contact,
      value,
      closeDate,
      owner,
      type,
      stageId: stage.id,
      activity: [
        { id: `${id}-1`, what: `Proposal opened 3 times by ${contact}`, when: "Today, 9:12 AM", tone: "info" },
        { id: `${id}-2`, what: `Call logged by ${owner.name}: pricing questions answered`, when: "Yesterday", tone: "primary" },
        { id: `${id}-3`, what: `Moved to ${stage.name}`, when: "Nov 22", tone: "violet" },
        { id: `${id}-4`, what: "Deal created from website form", when: "Nov 14", tone: "neutral" },
      ],
    };
  }),
);
