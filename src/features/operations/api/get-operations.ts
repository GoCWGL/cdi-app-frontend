import { getClients } from "@/features/clients/api/get-clients";
import { getContacts } from "@/features/contacts/api/get-contacts";
import { ALL_CLIENTS, type CalendarData, type CrmDocument, type DocumentsData, type FormsData, type TagsData, type TasksData, type WebsiteData } from "../types";
import { mockCalendar, mockDocuments, mockForms, mockTagCatalog, mockTasks, mockWebsite } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/tasks", "/calendar", "/forms", "/pages", "/documents").

export async function getTasks(): Promise<TasksData> {
  return mockTasks;
}

export async function getCalendar(): Promise<CalendarData> {
  return mockCalendar;
}

export async function getForms(): Promise<FormsData> {
  return mockForms;
}

export async function getWebsite(): Promise<WebsiteData> {
  return mockWebsite;
}

/** Every document, with the client name looked up from the client list. */
export async function getDocuments(): Promise<DocumentsData> {
  const names = new Map((await getClients()).map((c) => [c.id, c.businessName]));
  const clientName = (d: CrmDocument) =>
    d.clientId === ALL_CLIENTS ? "All clients" : d.clientId === null ? "Internal" : (names.get(d.clientId) ?? "Removed client");
  return { ...mockDocuments, documents: mockDocuments.documents.map((d) => ({ ...d, client: clientName(d) })) };
}

/**
 * What one client sees in their portal: documents for them plus ones shared
 * with every client. Drafts and internal documents never reach a portal.
 */
export async function getClientDocuments(clientId: string): Promise<CrmDocument[]> {
  const { documents } = await getDocuments();
  return documents.filter((d) => (d.clientId === clientId || d.clientId === ALL_CLIENTS) && d.status !== "Draft");
}

/** The tag catalog, with how many contacts carry each tag (from Contacts), most used first. */
export async function getTags(): Promise<TagsData> {
  const { contacts } = await getContacts();
  const tags = mockTagCatalog.map((tag) => {
    const tagged = contacts.filter((c) => c.tag === tag.name);
    return { ...tag, contacts: tagged.length, sample: tagged.slice(0, 3).map((c) => c.name) };
  });
  return { tags: tags.sort((a, b) => b.contacts - a.contacts || a.name.localeCompare(b.name)) };
}
