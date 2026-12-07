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

// ---- Social media (published to the client's connected accounts) -----------------

/** An uploaded image or video; served at /api/social-media/:id/media. */
export type PostMedia = { kind: "Image" | "Video"; contentType: string; sizeBytes: number };

/**
 * Where one platform's copy of a post is: Scheduled (waiting for its time),
 * Publishing (being sent), Processing (sent; the platform is still working on
 * the video), Published (live, with its link) or Failed (with the reason).
 */
export const deliveryStatuses = ["Scheduled", "Publishing", "Processing", "Published", "Failed"] as const;
export type DeliveryStatus = (typeof deliveryStatuses)[number];

export type SocialDelivery = {
  platform: SocialPlatform;
  status: DeliveryStatus;
  /** The live post, once published. */
  url: string | null;
  error: string | null;
  publishedAt: string | null;
};

/** Content Champion published (or scheduled) on a client's connected accounts. */
export type SocialMediaPost = {
  id: string;
  clientId: string;
  caption: string;
  platforms: SocialPlatform[];
  media: PostMedia | null;
  /** ISO time it goes out (or went out). */
  publishAt: string;
  deliveries: SocialDelivery[];
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

/** The post's fields; the image or video travels next to them as a file. */
export type SocialMediaFields = {
  caption: string;
  platforms: string[];
  /** ISO time with offset; null publishes right away. */
  publishAt: string | null;
  /** Edit only: drop the current image or video. */
  removeMedia?: boolean;
};

export type SocialMediaResult = { ok: true; post: SocialMediaPost } | { ok: false; error: string };

/** A client's account on one platform, connected by signing in to it. */
export type SocialAccount = {
  platform: SocialPlatform;
  name: string;
  handle: string;
  url: string;
  avatarUrl: string | null;
  /** "Reconnect needed": the platform stopped accepting the sign-in (expired or revoked). */
  status: "Connected" | "Reconnect needed";
  statusDetail: string | null;
  connectedBy: string;
  connectedAt: string | null;
};

/** Whether this server has the platform's app keys, so it can be connected. */
export type PlatformAvailability = { platform: SocialPlatform; provider: string; available: boolean };

/** An account the person can pick after signing in (e.g. one of several Facebook Pages). */
export type AccountCandidate = { key: string; platform: SocialPlatform; name: string; handle: string; url: string; avatarUrl: string | null };

/** Most characters X accepts in one post. */
export const X_MAX_TEXT = 280;

/** Largest image or video upload (the CRM Server's limit). */
export const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
