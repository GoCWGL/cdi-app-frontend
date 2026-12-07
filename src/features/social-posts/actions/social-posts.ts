"use server";

import { revalidatePath } from "next/cache";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId, requireSession } from "@/lib/auth/session";
import type { SocialPost, SocialPostInput, SocialPostResult } from "../types";

// The CRM Server validates posts (including that an image really is a
// PNG/JPEG/WebP/GIF), keeps the comment thread and enforces who may do what:
// drafts stay hidden from clients, and only the owning client can decide.

export type SimpleResult = { ok: true } | { ok: false; error: string };

const path = (id: string, rest = "") => `/social-posts/${encodeURIComponent(id)}${rest}`;

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}

async function simple(call: () => Promise<unknown>): Promise<SimpleResult> {
  const res = await runAction(call);
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

// ---- Admin ------------------------------------------------------------------

/** Admin-only: creates a post (id null) or edits one. */
export async function saveSocialPost(id: string | null, input: SocialPostInput): Promise<SocialPostResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (id !== null && !isSafeId(id)) return { ok: false, error: "That post wasn’t found." };
  const body = {
    clientId: input?.clientId ?? "",
    title: input?.title ?? "",
    caption: input?.caption ?? "",
    platforms: Array.isArray(input?.platforms) ? input.platforms : [],
    format: input?.format ?? "",
    publishDate: input?.publishDate ?? "",
    image: input?.image ?? null,
    intent: input?.intent,
    status: input?.intent === "save" && input.status ? input.status : undefined,
  };
  const res = await runAction(() =>
    id ? serverApi<SocialPost>(path(id), { method: "PUT", body }) : serverApi<SocialPost>("/social-posts", { method: "POST", body }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, post: res.value };
}

/** Admin-only: deletes a post. */
export async function deleteSocialPost(id: string): Promise<SimpleResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That record wasn’t found." };
  return simple(() => serverApi(path(id), { method: "DELETE" }));
}

/** Admin-only: replies on a post's comment thread. The client sees it on Graphics Approval and as an announcement. */
export async function addAdminComment(id: string, text: string): Promise<SimpleResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That record wasn’t found." };
  if (typeof text !== "string" || !text.trim()) return { ok: false, error: "Write a comment first." };
  return simple(() => serverApi(path(id, "/comments"), { method: "POST", body: { text: text.trim().slice(0, 5000) } }));
}

// ---- Client -----------------------------------------------------------------

/** Client-only: approves a post, or marks it not approved (which needs a comment). */
export async function respondToSocialPost(id: string, decision: "approve" | "reject", text: string): Promise<SimpleResult> {
  await requireSession("client");
  if (!isSafeId(id)) return { ok: false, error: "That post wasn’t found." };
  if (decision !== "approve" && decision !== "reject") return { ok: false, error: "Choose Approve or Not approve." };
  const body = typeof text === "string" ? text.trim() : "";
  if (decision === "reject" && !body) return { ok: false, error: "Tell us what to change so we can fix it." };
  return simple(() => serverApi(path(id, "/decision"), { method: "POST", body: { decision, text: body } }));
}

/** Client-only: records that the client opened a post, so its Champion comments stop showing as new. */
export async function markSocialPostSeen(id: string): Promise<SimpleResult> {
  await requireSession("client");
  if (!isSafeId(id)) return { ok: false, error: "That post wasn’t found." };
  return simple(() => serverApi(path(id, "/seen"), { method: "POST" }));
}

/** Client-only: comments on one of their posts without changing its status. */
export async function addClientComment(id: string, text: string): Promise<SimpleResult> {
  await requireSession("client");
  if (!isSafeId(id)) return { ok: false, error: "That post wasn’t found." };
  if (typeof text !== "string" || !text.trim()) return { ok: false, error: "Write a comment first." };
  return simple(() => serverApi(path(id, "/comments"), { method: "POST", body: { text: text.trim().slice(0, 5000) } }));
}
