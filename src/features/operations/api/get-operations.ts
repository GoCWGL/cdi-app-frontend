import { getClients } from "@/features/clients/api/get-clients";
import { ALL_CLIENTS, type CalendarData, type CrmDocument, type DocumentsData, type FormsData, type TasksData, type WebsiteData } from "../types";
import { mockCalendar, mockDocuments, mockForms, mockTasks, mockWebsite } from "./mock-data";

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
