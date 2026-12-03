"use server";

import { headers } from "next/headers";
import { routes } from "@/config/routes";
import { isLoginEmailFree, upsertClientLogin } from "@/lib/auth/mock-users";
import { requireSession } from "@/lib/auth/session";
import { findStoredClient, replaceClient } from "../api/clients-store";
import { sendPortalLoginEmail } from "../api/send-portal-email";
import type { PortalLoginResult } from "../types";
import { refreshClients } from "./refresh";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/** 14 random characters, without look-alikes such as 0/O and 1/l. */
function temporaryPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

async function loginUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}${routes.login}`;
}

/**
 * Admin-only: sets up the client's portal sign-in for their primary contact
 * and emails it to them. Sending again issues a new temporary password.
 */
export async function sendPortalLogin(clientId: string): Promise<PortalLoginResult> {
  await requireSession("admin");
  const client = typeof clientId === "string" ? findStoredClient(clientId) : undefined;
  if (!client) return { ok: false, error: "That client no longer exists." };

  const { email, name, firstName } = client.primaryContact;
  if (!isLoginEmailFree(client.id, email)) {
    return { ok: false, error: `${email} already signs in to another account. Change the primary contact’s email first.` };
  }
  const password = temporaryPassword();

  // Email first, so a failed send doesn't change a login that already works.
  const sent = await sendPortalLoginEmail({
    to: email,
    firstName,
    businessName: client.businessName,
    loginUrl: await loginUrl(),
    email,
    password,
    supportEmail: client.supportEmail,
  });
  if (!sent.ok) return sent;

  upsertClientLogin({ clientId: client.id, email, name, password });

  const sentAt = new Date().toISOString();
  replaceClient({ ...client, loginSentAt: sentAt });
  refreshClients(client.id);
  return { ok: true, email, sentAt };
}
