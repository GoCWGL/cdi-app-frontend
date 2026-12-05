import type { AutomationsData, EmailCampaignsData, MessagesData } from "../types";
import { emptyAutomations, emptyEmailCampaigns, emptyMessages } from "./empty-data";

// TODO(api): replace with apiRequest calls via lib/api ("/campaigns", "/conversations", "/automations").

export async function getEmailCampaigns(): Promise<EmailCampaignsData> {
  return emptyEmailCampaigns;
}

export async function getMessages(): Promise<MessagesData> {
  return emptyMessages;
}

export async function getAutomations(): Promise<AutomationsData> {
  return emptyAutomations;
}
