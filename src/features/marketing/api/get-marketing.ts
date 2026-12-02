import type { AutomationsData, EmailCampaignsData, MessagesData } from "../types";
import { mockAutomations, mockEmailCampaigns, mockMessages } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/campaigns", "/conversations", "/automations").

export async function getEmailCampaigns(): Promise<EmailCampaignsData> {
  return mockEmailCampaigns;
}

export async function getMessages(): Promise<MessagesData> {
  return mockMessages;
}

export async function getAutomations(): Promise<AutomationsData> {
  return mockAutomations;
}
