import { serverGet } from "@/lib/api/server";
import type { PlatformAvailability, SocialAccount, SocialMediaPost } from "../types";

/** One client's social media posts, newest first, with where each platform's copy is. */
export async function getClientSocialMedia(clientId: string): Promise<SocialMediaPost[]> {
  return serverGet<SocialMediaPost[]>(`/clients/${encodeURIComponent(clientId)}/social-media`);
}

/** The social accounts a client connected, in platform order. */
export async function getSocialAccounts(clientId: string): Promise<SocialAccount[]> {
  return serverGet<SocialAccount[]>(`/clients/${encodeURIComponent(clientId)}/social-accounts`);
}

/** Which platforms can be connected: those whose app keys are set on the CRM Server. */
export async function getSocialIntegrations(): Promise<PlatformAvailability[]> {
  return serverGet<PlatformAvailability[]>("/social-integrations");
}
