import { serverGet } from "@/lib/api/server";
import type { SocialPost, SocialPostRow } from "../types";

const byDate = (a: SocialPost, b: SocialPost) => a.publishDate.localeCompare(b.publishDate) || b.updatedAt.localeCompare(a.updatedAt);

/** Every client's posts with the client's name, for the admin board. */
export async function getSocialPosts(): Promise<SocialPostRow[]> {
  return (await serverGet<SocialPostRow[]>("/social-posts")).sort(byDate);
}

/**
 * One client's posts. The CRM Server never sends drafts to the client; an
 * admin gets them too, and they're dropped unless `includeDrafts`.
 */
export async function getClientSocialPosts(clientId: string, { includeDrafts = false } = {}): Promise<SocialPost[]> {
  const posts = await serverGet<SocialPost[]>(`/clients/${encodeURIComponent(clientId)}/social-posts`);
  return posts.filter((p) => includeDrafts || p.status !== "Draft").sort(byDate);
}
