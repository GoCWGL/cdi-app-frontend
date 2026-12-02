import type { Contact, ContactsData, Lifecycle } from "../types";

// Sample data from the design. Remove once the API is wired up.

type Row = [
  name: string,
  email: string,
  lifecycle: Lifecycle,
  company: string,
  owner: string,
  tag: string,
  score: number,
  last: string,
  role: string,
  phone: string,
  source: string,
];

const rows: Row[] = [
  ["Maya Chen", "maya@brightlinelabs.com", "Client", "Brightline Labs", "Alex Rivera", "Leadership", 92, "Session today", "COO", "(415) 555-0142", "Referral"],
  ["Jordan Ellis", "jordan.ellis@gmail.com", "Lead", "—", "Alex Rivera", "Webinar", 74, "12 min ago", "Founder", "(512) 555-0187", "Website form"],
  ["Priya Nair", "priya@nairgrowth.co", "Client", "Nair Growth Co.", "Jamie Lee", "Accelerator", 88, "3 hrs ago", "CEO", "(646) 555-0119", "LinkedIn"],
  ["Daniel Brooks", "dbrooks@northpeak.com", "Prospect", "Northpeak Consulting", "Alex Rivera", "Retainer", 81, "1 hr ago", "Managing Partner", "(303) 555-0164", "Referral"],
  ["Rosa Diaz", "rosa@diazcreative.studio", "Student", "Diaz Creative", "Taylor Morgan", "Course", 65, "Yesterday", "Owner", "(305) 555-0133", "Course page"],
  ["Sam Okafor", "sam.okafor@outlook.com", "Client", "—", "Jamie Lee", "Mastermind", 79, "Yesterday", "Consultant", "(404) 555-0176", "Podcast"],
  ["Lena Fischer", "lena@velastudio.design", "Prospect", "Vela Studio", "Taylor Morgan", "Team coaching", 70, "2 days ago", "Head of People", "(206) 555-0158", "Event"],
  ["Marcus Hall", "marcus@fieldstonegroup.com", "Former", "Fieldstone Group", "Jamie Lee", "Strategy", 42, "Sep 30", "VP Operations", "(312) 555-0191", "Outbound"],
];

const contacts: Contact[] = rows.map(
  ([name, email, lifecycle, company, owner, tag, score, lastActivity, role, phone, source], i) => {
    const id = `c${i + 1}`;
    return {
      id,
      name,
      email,
      phone,
      lifecycle,
      company,
      role,
      owner,
      tag,
      score,
      lastActivity,
      source,
      related: {
        activity: [
          { id: `${id}-a1`, title: "Email opened: “Your session recap”", sub: "Today, 8:40 AM", right: "" },
          { id: `${id}-a2`, title: `Note added by ${owner}`, sub: "Yesterday", right: "" },
          { id: `${id}-a3`, title: "Form submitted: Intake questionnaire", sub: "Nov 19", right: "" },
        ],
        deals: [
          { id: `${id}-d1`, title: "Leadership program", sub: "Discovery call", right: "$7,500" },
          { id: `${id}-d2`, title: "Mastermind add-on", sub: "Won · Oct 2", right: "$1,800" },
        ],
        sessions: [
          { id: `${id}-s1`, title: "Session 6 · Leadership coaching", sub: "Today, 9:30 AM · Video", right: "Upcoming" },
          { id: `${id}-s2`, title: "Session 5 · Leadership coaching", sub: "Nov 12 · Video", right: "Done" },
          { id: `${id}-s3`, title: "Session 4 · Leadership coaching", sub: "Oct 29 · In person", right: "Done" },
        ],
      },
    };
  },
);

export const mockContacts: ContactsData = {
  total: "1,284",
  views: [
    { id: "all", label: "All contacts", count: "1,284" },
    { id: "leads", label: "My leads", count: "86", lifecycle: "Lead" },
    { id: "clients", label: "Active clients", count: "37", lifecycle: "Client" },
    { id: "students", label: "Students", count: "142", lifecycle: "Student" },
  ],
  contacts,
};
