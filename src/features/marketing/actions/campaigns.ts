"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi, type ActionResult } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { CampaignDetail, CampaignInput, CampaignResult, SenderSettings } from "../types";

// Email campaigns are Super Admin only. The CRM Server re-checks everything
// (valid addresses, a ready campaign, who's in the audience) and cleans the HTML.

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const HTML_MAX = 512 * 1024;

function clean(input: Partial<CampaignInput>) {
  const out: Record<string, unknown> = {};
  if (input.name !== undefined) out.name = text(input.name, 120);
  if (input.subject !== undefined) out.subject = text(input.subject, 200);
  if (input.preheader !== undefined) out.preheader = text(input.preheader, 200);
  if (input.fromName !== undefined) out.fromName = text(input.fromName, 80);
  if (input.fromEmail !== undefined) out.fromEmail = text(input.fromEmail, 254);
  if (input.replyTo !== undefined) out.replyTo = text(input.replyTo, 254);
  if (input.html !== undefined) out.html = text(input.html, HTML_MAX);
  if (input.design !== undefined && input.design && typeof input.design === "object") out.design = input.design;
  if (input.audienceAll !== undefined) out.audienceAll = input.audienceAll === true;
  if (input.tagIds !== undefined) out.tagIds = (Array.isArray(input.tagIds) ? input.tagIds : []).filter(isSafeId).slice(0, 50);
  return out;
}

const path = (campaignId: string) => `/email-campaigns/${encodeURIComponent(campaignId)}`;
const notFound = "That campaign wasn’t found.";

function refresh(campaignId?: string) {
  revalidatePath(routes.admin.emailCampaigns);
  if (campaignId) revalidatePath(routes.admin.emailCampaign(campaignId));
}

async function call(campaignId: string, run: () => Promise<CampaignDetail>): Promise<CampaignResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(campaignId)) return { ok: false, error: notFound };
  const res = await runAction(run);
  if (!res.ok) return res;
  refresh(campaignId);
  return { ok: true, campaign: res.value };
}

/** Saves the From name, From email and Reply-To new campaigns start with. */
export async function saveSenderSettings(input: SenderSettings): Promise<{ ok: true; sender: SenderSettings } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  const body = { fromName: text(input?.fromName, 80), fromEmail: text(input?.fromEmail, 254), replyTo: text(input?.replyTo, 254) };
  const res = await runAction(() => serverApi<SenderSettings>("/email-campaigns/settings", { method: "PUT", body }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, sender: res.value };
}

/** A new draft campaign (from a template's design, or a copy of another campaign). */
export async function createCampaign(input: Partial<CampaignInput> & { name: string }): Promise<CampaignResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<CampaignDetail>("/email-campaigns", { method: "POST", body: clean(input) }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, campaign: res.value };
}

/** Saves the designer's changes to a draft or scheduled campaign. */
export async function updateCampaign(campaignId: string, input: Partial<CampaignInput>): Promise<CampaignResult> {
  return call(campaignId, () => serverApi<CampaignDetail>(path(campaignId), { method: "PATCH", body: clean(input) }));
}

/** Sends now (when scheduledAt is null) or at scheduledAt (an ISO time). */
export async function sendCampaign(campaignId: string, scheduledAt: string | null): Promise<CampaignResult> {
  const when = scheduledAt && !Number.isNaN(Date.parse(scheduledAt)) ? new Date(scheduledAt).toISOString() : null;
  return call(campaignId, () => serverApi<CampaignDetail>(`${path(campaignId)}/send`, { method: "POST", body: { scheduledAt: when } }));
}

/** Moves a scheduled campaign back to drafts. */
export async function unscheduleCampaign(campaignId: string): Promise<CampaignResult> {
  return call(campaignId, () => serverApi<CampaignDetail>(`${path(campaignId)}/unschedule`, { method: "POST" }));
}

/** Emails the campaign as it's saved to up to five addresses, marked [Test]. */
export async function sendTestEmail(campaignId: string, to: string[]): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(campaignId)) return { ok: false, error: notFound };
  const addresses = (Array.isArray(to) ? to : []).map((x) => text(x, 254).trim()).filter(Boolean).slice(0, 5);
  if (addresses.length === 0) return { ok: false, error: "Enter an email address for the test." };
  const res = await runAction(() => serverApi<{ sent: number }>(`${path(campaignId)}/test`, { method: "POST", body: { to: addresses } }));
  return res.ok ? { ok: true, sent: res.value.sent } : res;
}

export async function deleteCampaign(campaignId: string): Promise<ActionResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(campaignId)) return { ok: false, error: notFound };
  const res = await runAction(() => serverApi(path(campaignId), { method: "DELETE" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

/** A new draft with another campaign's content, From and audience. */
export async function duplicateCampaign(campaignId: string): Promise<CampaignResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(campaignId)) return { ok: false, error: notFound };
  const source = await runAction(() => serverApi<CampaignDetail>(path(campaignId)));
  if (!source.ok) return source;
  const c = source.value;
  return createCampaign({
    name: `${c.name} (copy)`.slice(0, 120),
    subject: c.subject,
    preheader: c.preheader,
    fromName: c.fromName,
    fromEmail: c.fromEmail,
    replyTo: c.replyTo,
    design: c.design as CampaignInput["design"],
    html: c.html,
    audienceAll: c.audienceAll,
    tagIds: c.tagIds,
  });
}
