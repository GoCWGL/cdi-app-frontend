import type { CalendarData, DocumentsData, FormsData, TasksData, WebsiteData } from "../types";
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

export async function getDocuments(): Promise<DocumentsData> {
  return mockDocuments;
}
