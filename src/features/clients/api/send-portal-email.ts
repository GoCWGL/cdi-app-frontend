// Server-only: never import this from a Client Component.
import { env } from "@/config/env";

export type PortalLoginEmail = {
  to: string;
  firstName: string;
  businessName: string;
  loginUrl: string;
  email: string;
  password: string;
  supportEmail: string;
};

/**
 * Emails a client their portal sign-in.
 *
 * TODO(api): send through the CRM Server's email endpoint. Until then nothing
 * leaves this app: in development the email is written to the server log so
 * the login can be tested, and in production sending fails with a clear error.
 */
export async function sendPortalLoginEmail(message: PortalLoginEmail): Promise<{ ok: true } | { ok: false; error: string }> {
  if (env.isProduction) {
    return { ok: false, error: "Email sending isn’t connected yet. Ask your developer to connect the CRM Server’s email service." };
  }
  console.info(
    [
      "",
      "── Portal login email (development: not actually sent) ──",
      `To: ${message.to}`,
      `Subject: Your ${message.businessName} client portal login`,
      "",
      `Hi ${message.firstName},`,
      "",
      `Your Champion Dentists & Doctors client portal for ${message.businessName} is ready.`,
      `Sign in at ${message.loginUrl}`,
      `Email: ${message.email}`,
      `Temporary password: ${message.password}`,
      "",
      `Questions? Reply to ${message.supportEmail}.`,
      "──────────────────────────────────────────────",
      "",
    ].join("\n"),
  );
  return { ok: true };
}
