export type Lifecycle = "Lead" | "Client" | "Student" | "Prospect" | "Former";

export type RelatedItem = { id: string; title: string; sub: string; right: string };

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  lifecycle: Lifecycle;
  company: string;
  role: string;
  owner: string;
  tag: string;
  /** Lead score, 0–100. */
  score: number;
  lastActivity: string;
  source: string;
  related: {
    activity: RelatedItem[];
    deals: RelatedItem[];
    sessions: RelatedItem[];
  };
};

export type ContactView = {
  id: "all" | "leads" | "clients" | "students";
  label: string;
  /** Total across the whole workspace (not just the loaded page). */
  count: string;
  lifecycle?: Lifecycle;
};

export type ContactsData = {
  views: ContactView[];
  contacts: Contact[];
  total: string;
};
