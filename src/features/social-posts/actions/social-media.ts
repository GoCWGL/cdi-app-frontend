"use server";

import { revalidatePath } from "next/cache";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, getSession, isSafeId } from "@/lib/auth/session";
import { can } from "@/lib/auth/access";
import { MAX_MEDIA_BYTES, socialPlatforms, type AccountCandidate, type SocialAccount, type SocialMediaFields, type SocialMediaPost, type SocialMediaResult } from "../types";
import type { SimpleResult } from "./social-posts";

// Only admins post (from the client's portal); the client, or an admin for
// them, manages the connected accounts. The CRM Server enforces both too.

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}

/**
 * Admin-only: publishes content to a client's portal (id null) or edits a post.
 * `form` carries `data` (the SocialMediaFields as JSON) and an optional `file` (image or video).
 */
export async function saveSocialMediaPost(clientId: string, id: string | null, form: FormData): Promise<SocialMediaResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(clientId) || (id !== null && !isSafeId(id))) return { ok: false, error: "That post wasn’t found." };
  if (!(form instanceof FormData)) return { ok: false, error: "Something went wrong. Please try again." };

  let fields: SocialMediaFields;
  try {
    fields = JSON.parse(String(form.get("data") ?? ""));
  } catch {
    return { ok: false, error: "Something went wrong. Please try again." };
  }
  const outgoing = new FormData();
  outgoing.set(
    "data",
    JSON.stringify({
      caption: typeof fields?.caption === "string" ? fields.caption : "",
      platforms: Array.isArray(fields?.platforms) ? fields.platforms.filter((p) => typeof p === "string") : [],
      publish_at: typeof fields?.publishAt === "string" && !Number.isNaN(Date.parse(fields.publishAt)) ? fields.publishAt : null,
      remove_media: fields?.removeMedia === true,
    }),
  );
  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_MEDIA_BYTES) return { ok: false, error: "Files can be at most 25 MB." };
    outgoing.set("file", file, file.name);
  }

  const res = await runAction(() =>
    id
      ? serverApi<SocialMediaPost>(`/social-media/${encodeURIComponent(id)}`, { method: "PUT", form: outgoing })
      : serverApi<SocialMediaPost>(`/clients/${encodeURIComponent(clientId)}/social-media`, { method: "POST", form: outgoing }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, post: res.value };
}

/** Admin-only: sends a platform's failed copy of a post again. */
export async function retrySocialDelivery(id: string, platform: string): Promise<SocialMediaResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id) || !isPlatform(platform)) return { ok: false, error: "That post wasn’t found." };
  const res = await runAction(() =>
    serverApi<SocialMediaPost>(`/social-media/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(platform)}/retry`, { method: "POST" }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, post: res.value };
}

/** Admin-only: removes a post from the client's portal (what's live on the platforms stays). */
export async function deleteSocialMediaPost(id: string): Promise<SimpleResult> {
  if (!(await authorizeAdmin("social_posts"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That post wasn’t found." };
  const res = await runAction(() => serverApi(`/social-media/${encodeURIComponent(id)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

/** The client themself, or an admin with Graphics Approval & Social Media. */
async function mayManageAccounts(clientId: string): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  if (session.role === "client") return session.clientId === clientId;
  return session.role === "admin" && can(session, "social_posts");
}

const isPlatform = (value: unknown): value is SocialAccount["platform"] => socialPlatforms.includes(value as SocialAccount["platform"]);

/** The sign-in's id from the CRM Server (URL-safe random text). */
const isPickId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{16,128}$/.test(value);

/** Where the portal page that started a sign-in lives, so the platform sends the person back there. */
const RETURN_TO = /^\/(client|admin\/clients\/[a-z0-9-]+)(\/[a-z0-9-]+)*$/;

/**
 * Starts connecting a platform: returns the platform's sign-in page for the
 * browser to open. It comes back to /oauth/social/:provider, then `returnTo`.
 */
export async function startSocialConnect(clientId: string, platform: string, returnTo: string): Promise<{ ok: true; authorizeUrl: string } | { ok: false; error: string }> {
  if (!isSafeId(clientId) || !isPlatform(platform)) return { ok: false, error: "That account wasn’t found." };
  if (typeof returnTo !== "string" || !RETURN_TO.test(returnTo)) return { ok: false, error: "Something went wrong. Please try again." };
  if (!(await mayManageAccounts(clientId))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() =>
    serverApi<{ authorizeUrl: string }>(`/clients/${encodeURIComponent(clientId)}/social-accounts/connect`, { method: "POST", body: { platform, returnTo } }),
  );
  if (!res.ok) return res;
  return { ok: true, authorizeUrl: res.value.authorizeUrl };
}

/** After signing in to a platform with several accounts (e.g. Facebook Pages): the ones to choose from. */
export async function getPickOptions(clientId: string, pickId: string): Promise<{ ok: true; options: AccountCandidate[] } | { ok: false; error: string }> {
  if (!isSafeId(clientId) || !isPickId(pickId)) return { ok: false, error: "That sign-in expired. Click Connect to try again." };
  if (!(await mayManageAccounts(clientId))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<AccountCandidate[]>(`/clients/${encodeURIComponent(clientId)}/social-accounts/pick/${encodeURIComponent(pickId)}`));
  if (!res.ok) return { ok: false, error: res.error === "That item no longer exists." ? "That sign-in expired. Click Connect to try again." : res.error };
  return { ok: true, options: res.value };
}

/** Connects the accounts the person picked (at most one per platform). */
export async function pickSocialAccounts(clientId: string, pickId: string, keys: string[]): Promise<{ ok: true; connected: string[] } | { ok: false; error: string }> {
  if (!isSafeId(clientId) || !isPickId(pickId)) return { ok: false, error: "That sign-in expired. Click Connect to try again." };
  const picked = Array.isArray(keys) ? keys.filter((k) => typeof k === "string" && k.length <= 200).slice(0, 10) : [];
  if (picked.length === 0) return { ok: false, error: "Choose an account to connect." };
  if (!(await mayManageAccounts(clientId))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() =>
    serverApi<string[]>(`/clients/${encodeURIComponent(clientId)}/social-accounts/pick/${encodeURIComponent(pickId)}`, { method: "POST", body: { keys: picked } }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, connected: res.value };
}

/** Disconnects the client's account on one platform. */
export async function disconnectSocialAccount(clientId: string, platform: string): Promise<SimpleResult> {
  if (!isSafeId(clientId) || !isPlatform(platform)) return { ok: false, error: "That account wasn’t found." };
  if (!(await mayManageAccounts(clientId))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() =>
    serverApi(`/clients/${encodeURIComponent(clientId)}/social-accounts/${encodeURIComponent(platform)}`, { method: "DELETE" }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}
