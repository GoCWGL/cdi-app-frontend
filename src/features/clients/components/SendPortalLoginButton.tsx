"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { sendPortalLogin } from "../actions/portal-login";
import type { ClientAccount } from "../types";
import styles from "./SendPortalLoginButton.module.scss";

type SendPortalLoginButtonProps = {
  clientId: string;
  login: ClientAccount["portalLogin"];
  /** Where it's used: a table row (compact) or a card (with a status line). */
  variant?: "row" | "card";
  size?: "sm" | "md";
};

/**
 * Emails the client's primary contact their portal sign-in. Shown while the
 * client has no portal login yet, and as "Resend" once one was emailed.
 * Logins set up some other way have nothing to send.
 */
export function SendPortalLoginButton({ clientId, login, variant = "row", size = "sm" }: SendPortalLoginButtonProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (login && !login.sentAt && !sentTo) return null;

  const resend = Boolean(login?.sentAt || sentTo);
  const send = () =>
    startTransition(async () => {
      setError(null);
      const res = await sendPortalLogin(clientId);
      if (res.ok) setSentTo(res.email);
      else setError(res.error);
    });

  return (
    <span className={variant === "card" ? styles.card : styles.row}>
      <Button size={size} icon="send" variant={resend ? "outline" : "primary"} raised={!resend && variant === "card"} block={variant === "card"} onClick={send} disabled={pending}>
        {pending ? "Sending…" : resend ? "Resend login" : "Send portal login"}
      </Button>
      {error && (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      )}
      {sentTo && !error && (
        <span role="status" className={styles.sent}>
          Login emailed to {sentTo}
        </span>
      )}
    </span>
  );
}
