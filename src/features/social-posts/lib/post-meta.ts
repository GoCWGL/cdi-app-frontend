import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";
import type { PostComment, PostStatus, SocialPlatform } from "../types";

export const statusTone: Record<PostStatus, Tone> = {
  Draft: "neutral",
  "Pending approval": "warning",
  "Not approved": "danger",
  Approved: "success",
  Published: "info",
};

export const statusIcon: Record<PostStatus, IconName> = {
  Draft: "edit",
  "Pending approval": "clock",
  "Not approved": "alert",
  Approved: "checkCircle",
  Published: "send",
};

export const platformTone: Record<SocialPlatform, Tone> = {
  Instagram: "pink",
  Facebook: "indigo",
  LinkedIn: "sky",
  TikTok: "neutral",
  X: "neutral",
};

/** "Thu, Dec 10, 2026" — fixed to UTC so server and browser render the same text. */
export function formatPublishDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "No date";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** "Dec 3, 4:05 PM UTC" */
export function formatStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";
}

/** Champion comments the client hasn't seen yet (posted after they last opened the post). */
export function newAdminComments(post: { comments: readonly PostComment[]; clientSeenAt?: string | null }, seenAt = post.clientSeenAt): PostComment[] {
  return post.comments.filter((c) => c.role === "admin" && c.kind === "comment" && (!seenAt || c.at > seenAt));
}

/** Everything Champion did on the post since the client last opened it: sends for approval and comments. */
export function unseenAdminActivity(post: { comments: readonly PostComment[]; clientSeenAt?: string | null }): PostComment[] {
  return post.comments.filter((c) => c.role === "admin" && (c.kind === "comment" || c.kind === "sent") && (!post.clientSeenAt || c.at > post.clientSeenAt));
}

/** Where the browser loads a post's image or video (proxied, with the viewer's session). */
export const mediaSrc = (post: { id: string; updatedAt: string }) => `/api/social-media/${encodeURIComponent(post.id)}/media?v=${encodeURIComponent(post.updatedAt)}`;
