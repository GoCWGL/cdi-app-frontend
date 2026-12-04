// Server-only: never import this from a Client Component.
import type { SocialPost } from "../types";
import { mockSocialPosts } from "./mock-data";

// TODO(api): TEMPORARY in-memory store, seeded from the sample posts, until the
// CRM Server has social post endpoints. It lives in this server process only:
// changes are lost on restart and not shared between instances.

const globalStore = globalThis as typeof globalThis & { __socialPosts?: SocialPost[] };
const store: SocialPost[] = (globalStore.__socialPosts ??= mockSocialPosts.map((p) => ({
  ...p,
  platforms: [...p.platforms],
  comments: p.comments.map((c) => ({ ...c })),
})));

export function listStoredPosts(): SocialPost[] {
  return store;
}

export function findStoredPost(id: string): SocialPost | undefined {
  return store.find((p) => p.id === id);
}

export function insertPost(post: SocialPost): void {
  store.unshift(post);
}

export function replacePost(post: SocialPost): void {
  const i = store.findIndex((p) => p.id === post.id);
  if (i !== -1) store[i] = post;
}

export function removePost(id: string): void {
  const i = store.findIndex((p) => p.id === id);
  if (i !== -1) store.splice(i, 1);
}
