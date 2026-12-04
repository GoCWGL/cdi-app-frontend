"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { requireSession } from "@/lib/auth/session";
import { SOCIAL_POSTS_TAG } from "../api/get-social-posts";
import { unseenAdminActivity } from "../lib/post-meta";
import { findStoredPost, insertPost, removePost, replacePost } from "../api/posts-store";
import {
  postFormats,
  postStatuses,
  socialPlatforms,
  type PostComment,
  type SocialPost,
  type SocialPostInput,
  type SocialPostResult,
} from "../types";

export type SimpleResult = { ok: true } | { ok: false; error: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Resized in the browser first; this keeps the store (and the request) small. */
const MAX_IMAGE_CHARS = 950_000;
const IMAGE = /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function refresh() {
  updateTag(SOCIAL_POSTS_TAG);
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}

function comment(authorName: string, role: PostComment["role"], kind: PostComment["kind"], text: string): PostComment {
  return { id: newId("c"), authorName, role, kind, text, at: new Date().toISOString() };
}

// ---- Admin ------------------------------------------------------------------

/** Admin-only: creates a post (id null) or edits one. */
export async function saveSocialPost(id: string | null, input: SocialPostInput): Promise<SocialPostResult> {
  const session = await requireSession("admin");
  const current = id ? findStoredPost(id) : undefined;
  if (id && !current) return { ok: false, error: "That post no longer exists." };

  const clientId = clean(input?.clientId, 80);
  const title = clean(input?.title, 120);
  const caption = clean(input?.caption, 2200);
  const platforms = socialPlatforms.filter((p) => Array.isArray(input?.platforms) && input.platforms.includes(p));
  const format = postFormats.find((f) => f === input?.format);
  const publishDate = clean(input?.publishDate, 10);
  const image = input?.image ?? null;

  if (!clientId || !(await getClientAccount(clientId))) return { ok: false, error: "Choose a client." };
  if (!title) return { ok: false, error: "Give the post a title." };
  if (platforms.length === 0) return { ok: false, error: "Choose at least one platform." };
  if (!format) return { ok: false, error: "Choose a format." };
  if (!DATE.test(publishDate)) return { ok: false, error: "Choose a publish date." };
  if (image !== null && (typeof image !== "string" || image.length > MAX_IMAGE_CHARS || !IMAGE.test(image))) {
    return { ok: false, error: "The image must be a PNG, JPG, WebP or GIF under about 700 KB." };
  }

  const now = new Date().toISOString();
  const comments = [...(current?.comments ?? [])];
  let status = current?.status ?? "Draft";
  if (input.intent === "send") {
    status = "Pending approval";
    comments.push(comment(session.name, "admin", "sent", current?.status === "Not approved" ? "Updated and sent for approval again." : "Sent for approval."));
  } else if (input.intent === "save" && input.status) {
    const chosen = postStatuses.find((s) => s === input.status);
    if (!chosen) return { ok: false, error: "Choose a status." };
    status = chosen;
  } else if (input.intent === "draft") {
    status = "Draft";
  }

  const post: SocialPost = {
    id: current?.id ?? newId("sp"),
    clientId,
    title,
    caption,
    platforms,
    format,
    publishDate,
    image,
    status,
    comments,
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  };

  if (current) replacePost(post);
  else insertPost(post);
  refresh();
  return { ok: true, post };
}

/** Admin-only: deletes a post. */
export async function deleteSocialPost(id: string): Promise<SimpleResult> {
  await requireSession("admin");
  if (!findStoredPost(id)) return { ok: false, error: "That post no longer exists." };
  removePost(id);
  refresh();
  return { ok: true };
}

/**
 * Admin-only: replies on a post's comment thread. The client sees it
 * highlighted on Social Posts and as an announcement (not for drafts, which
 * the client can't see yet).
 */
export async function addAdminComment(id: string, text: string): Promise<SimpleResult> {
  const session = await requireSession("admin");
  const post = findStoredPost(id);
  const body = clean(text, 1000);
  if (!post) return { ok: false, error: "That post no longer exists." };
  if (!body) return { ok: false, error: "Write a comment first." };
  replacePost({ ...post, comments: [...post.comments, comment(session.name, "admin", "comment", body)], updatedAt: new Date().toISOString() });

  refresh();
  return { ok: true };
}

// ---- Client -----------------------------------------------------------------

/** A post the signed-in client may see: their own, and not a draft. */
async function ownPost(id: string) {
  const session = await requireSession("client");
  const post = typeof id === "string" ? findStoredPost(id) : undefined;
  if (!post || post.clientId !== session.clientId || post.status === "Draft") return { session, post: undefined };
  return { session, post };
}

/**
 * Client-only: approves a post, or marks it not approved. A "not approved"
 * needs a comment so the team knows what to change.
 */
export async function respondToSocialPost(id: string, decision: "approve" | "reject", text: string): Promise<SimpleResult> {
  const { session, post } = await ownPost(id);
  if (!post) return { ok: false, error: "That post is no longer available." };
  if (post.status === "Published") return { ok: false, error: "This post is already published." };
  const body = clean(text, 1000);
  if (decision === "reject" && !body) return { ok: false, error: "Tell us what to change so we can fix it." };
  if (decision !== "approve" && decision !== "reject") return { ok: false, error: "Choose Approve or Not approve." };

  const approved = decision === "approve";
  replacePost({
    ...post,
    status: approved ? "Approved" : "Not approved",
    comments: [...post.comments, comment(session.name, "client", approved ? "approved" : "not-approved", body)],
    updatedAt: new Date().toISOString(),
  });
  refresh();
  return { ok: true };
}

/** Client-only: records that the client opened a post, so its Champion comments stop showing as new. */
export async function markSocialPostSeen(id: string): Promise<SimpleResult> {
  const { post } = await ownPost(id);
  if (!post) return { ok: false, error: "That post is no longer available." };
  // Nothing new since they last looked: skip the write and the refresh.
  if (unseenAdminActivity(post).length === 0) return { ok: true };
  replacePost({ ...post, clientSeenAt: new Date().toISOString() });
  refresh();
  return { ok: true };
}

/** Client-only: comments on one of their posts without changing its status. */
export async function addClientComment(id: string, text: string): Promise<SimpleResult> {
  const { session, post } = await ownPost(id);
  const body = clean(text, 1000);
  if (!post) return { ok: false, error: "That post is no longer available." };
  if (!body) return { ok: false, error: "Write a comment first." };
  replacePost({ ...post, comments: [...post.comments, comment(session.name, "client", "comment", body)], updatedAt: new Date().toISOString() });
  refresh();
  return { ok: true };
}

