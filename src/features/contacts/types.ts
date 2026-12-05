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
  /** Tag names, sorted. */
  tags: string[];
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

/** One contact from an import file, before the CRM Server checks it. */
export type ContactImportRow = {
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  lifecycle: string;
  owner: string;
  source: string;
  tags: string[];
};

export type ContactImportResult =
  | { ok: true; imported: number; updated: number; skipped: number; tagsCreated: string[]; errors: string[] }
  | { ok: false; error: string };
