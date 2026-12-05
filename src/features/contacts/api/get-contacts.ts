import { serverGet, serverGetIfAllowed } from "@/lib/api/server";
import type { Contact, ContactsData, Lifecycle } from "../types";

/** A contact as the CRM Server's GET /contacts returns it (after snake_case → camelCase). */
type ApiContact = Omit<Contact, "lastActivity" | "related" | "lifecycle"> & { lifecycle: Lifecycle; createdAt: string | null };

const added = (iso: string | null) =>
  iso ? `Added ${new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}` : "—";

/** Every contact from the CRM Server, with view counts worked out from them (Super Admins only). */
export async function getContacts(): Promise<ContactsData> {
  return toContactsData(await serverGet<ApiContact[]>("/contacts"));
}

/** Like getContacts, but null for an admin who can't open Contacts (so the dashboard still loads). */
export async function getContactsIfAllowed(): Promise<ContactsData | null> {
  const apiContacts = await serverGetIfAllowed<ApiContact[]>("/contacts");
  return apiContacts && toContactsData(apiContacts);
}

function toContactsData(apiContacts: ApiContact[]): ContactsData {
  const contacts: Contact[] = apiContacts.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    lifecycle: c.lifecycle,
    company: c.company,
    role: c.role,
    owner: c.owner,
    tags: c.tags,
    lastActivity: added(c.createdAt),
    source: c.source,
    // TODO(api): activity, deals and sessions per contact once the CRM Server records them.
    related: { activity: [], deals: [], sessions: [] },
  }));
  const count = (lifecycle?: Lifecycle) => String(lifecycle ? contacts.filter((c) => c.lifecycle === lifecycle).length : contacts.length);
  return {
    total: count(),
    views: [
      { id: "all", label: "All contacts", count: count() },
      { id: "leads", label: "Leads", count: count("Lead"), lifecycle: "Lead" },
      { id: "clients", label: "Clients", count: count("Client"), lifecycle: "Client" },
      { id: "students", label: "Students", count: count("Student"), lifecycle: "Student" },
    ],
    contacts,
  };
}
