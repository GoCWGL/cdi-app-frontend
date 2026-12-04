// TODO(api): replace with Zod schemas once the CRM Server has social post endpoints.

export const socialPlatforms = ["Instagram", "Facebook", "LinkedIn", "TikTok", "X"] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

export const postFormats = ["Image", "Carousel", "Reel", "Story", "Text"] as const;
export type PostFormat = (typeof postFormats)[number];

/**
 * Draft: only the admin sees it. Pending approval: waiting on the client.
 * Approved / Not approved: the client's answer. Published: live on the platform.
 */
export const postStatuses = ["Draft", "Pending approval", "Not approved", "Approved", "Published"] as const;
export type PostStatus = (typeof postStatuses)[number];

export type PostComment = {
  id: string;
  authorName: string;
  role: "admin" | "client";
  /** What happened with the comment: a plain comment, or the client's decision. */
  kind: "comment" | "approved" | "not-approved" | "sent";
  text: string;
  /** ISO timestamp. */
  at: string;
};

export type SocialPost = {
  id: string;
  clientId: string;
  title: string;
  caption: string;
  platforms: SocialPlatform[];
  format: PostFormat;
  /** "2026-12-10" */
  publishDate: string;
  /** Creative as a data: URL (resized in the browser before upload), or null. */
  image: string | null;
  status: PostStatus;
  comments: PostComment[];
  /** When the client last opened the post; Champion comments after this are new to them. */
  clientSeenAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

/** A post with its client's name, for the admin board. */
export type SocialPostRow = SocialPost & { clientName: string };

/** What the admin enters to create or edit a post. */
export type SocialPostInput = {
  clientId: string;
  title: string;
  caption: string;
  platforms: string[];
  format: string;
  publishDate: string;
  image: string | null;
  /** Save keeps a draft; send puts it in front of the client for approval. */
  intent: "draft" | "send" | "save";
  /** Admin may also set the status directly (e.g. mark as Published). */
  status?: string;
};

export type SocialPostResult = { ok: true; post: SocialPost } | { ok: false; error: string };
