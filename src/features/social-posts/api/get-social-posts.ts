import { cacheLife, cacheTag } from "next/cache";
import { getClients } from "@/features/clients/api/get-clients";
import type { SocialPost, SocialPostRow } from "../types";
import { listStoredPosts } from "./posts-store";

// TODO(api): replace with apiRequest calls via lib/api ("/social-posts").

/** Cache tag for social posts; every social post action updates it. */
export const SOCIAL_POSTS_TAG = "social-posts";

const byDate = (a: SocialPost, b: SocialPost) => a.publishDate.localeCompare(b.publishDate) || b.updatedAt.localeCompare(a.updatedAt);

async function allPosts(): Promise<SocialPost[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SOCIAL_POSTS_TAG);
  return structuredClone(listStoredPosts()).sort(byDate);
}

/** Every client's posts with the client's name, for the admin board. */
export async function getSocialPosts(): Promise<SocialPostRow[]> {
  const [posts, clients] = await Promise.all([allPosts(), getClients()]);
  const names = new Map(clients.map((c) => [c.id, c.businessName]));
  return posts.map((p) => ({ ...p, clientName: names.get(p.clientId) ?? "Removed client" }));
}

/** One client's posts. Drafts stay hidden from the client's portal. */
export async function getClientSocialPosts(clientId: string, { includeDrafts = false } = {}): Promise<SocialPost[]> {
  return (await allPosts()).filter((p) => p.clientId === clientId && (includeDrafts || p.status !== "Draft"));
}
