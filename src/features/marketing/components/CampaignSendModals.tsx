"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import styles from "./CampaignModals.module.scss";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** "2026-12-08T14:30" in the browser's time zone, for <input type="datetime-local">. */
function localInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type TestProps = { open: boolean; onClose: () => void; onSend: (to: string[]) => Promise<{ ok: true; sent: number } | { ok: false; error: string }> };

/** Sends the current design to a few addresses, marked [Test]. */
export function TestEmailModal({ open, onClose, onSend }: TestProps) {
  const id = useId();
  const [to, setTo] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const list = to.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
    if (list.length === 0) return setResult({ ok: false, text: "Enter at least one email address." });
    if (list.length > 5) return setResult({ ok: false, text: "Send a test to five addresses at most." });
    const bad = list.find((x) => !isEmail(x));
    if (bad) return setResult({ ok: false, text: `“${bad}” isn’t a valid email address.` });
    setResult(null);
    startTransition(async () => {
      const res = await onSend(list);
      setResult(res.ok ? { ok: true, text: `Test sent to ${res.sent} address${res.sent === 1 ? "" : "es"}. Check the inbox (and spam folder).` } : { ok: false, text: res.error });
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send a test email"
      description="See it in a real inbox before your contacts do. Personal details are left blank in tests."
      icon={<IconTile icon="send" tone="info" />}
      footer={
        <>
          <Button variant="glass" size="md" onClick={onClose} disabled={pending}>
            Close
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon="send" disabled={pending}>
            {pending ? "Sending…" : "Send test"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.field}>
          <span>Send to</span>
          <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@example.com, colleague@example.com" autoFocus />
          <small>Up to five addresses, separated by commas. Your latest changes are saved first.</small>
        </label>
        {result && (
          <p className={result.ok ? styles.success : styles.error} role={result.ok ? "status" : "alert"}>
            <Icon name={result.ok ? "checkCircle" : "alert"} size={14} strokeWidth={2.2} /> {result.text}
          </p>
        )}
      </form>
    </Modal>
  );
}

type SendProps = {
  open: boolean;
  onClose: () => void;
  summary: { from: string; subject: string; audience: string; recipients: string };
  /** An ISO time, or null to send now. */
  onSend: (scheduledAt: string | null) => Promise<{ ok: boolean; error?: string }>;
};

/** The last check before a campaign goes out: send now or pick a time. */
export function SendCampaignModal({ open, onClose, summary, onSend }: SendProps) {
  const id = useId();
  const [mode, setMode] = useState<"now" | "later">("now");
  const [at, setAt] = useState(() => localInput(new Date(Date.now() + 60 * 60 * 1000)));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    let when: string | null = null;
    if (mode === "later") {
      const date = new Date(at);
      if (Number.isNaN(date.getTime())) return setError("Pick a date and time.");
      if (date.getTime() < Date.now() + 60_000) return setError("Pick a time in the future, or choose Send now.");
      when = date.toISOString();
    }
    setError(null);
    startTransition(async () => {
      const res = await onSend(when);
      if (!res.ok) return setError(res.error ?? "It couldn’t be sent.");
      onClose();
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ready to send?"
      description="Once it starts sending, it can’t be stopped or changed."
      icon={<IconTile icon="send" tone="primary" />}
      footer={
        <>
          <Button variant="glass" size="md" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon={mode === "now" ? "send" : "clock"} disabled={pending}>
            {pending ? "Working…" : mode === "now" ? `Send to ${summary.recipients}` : "Schedule"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <dl className={styles.summary}>
          <dt>From</dt>
          <dd>{summary.from}</dd>
          <dt>Subject</dt>
          <dd>{summary.subject}</dd>
          <dt>To</dt>
          <dd>
            {summary.audience} · {summary.recipients}
          </dd>
        </dl>
        <div className={styles.choice} role="radiogroup" aria-label="When">
          <label className={styles.option}>
            <input type="radio" name="when" checked={mode === "now"} onChange={() => setMode("now")} /> Send now
          </label>
          <label className={styles.option}>
            <input type="radio" name="when" checked={mode === "later"} onChange={() => setMode("later")} /> Schedule for later
          </label>
        </div>
        {mode === "later" && (
          <label className={styles.field}>
            <span>Send at</span>
            <input type="datetime-local" value={at} min={localInput(new Date())} onChange={(e) => setAt(e.target.value)} />
            <small>Your local time. You can still edit it, or move it back to drafts, until then.</small>
          </label>
        )}
        <p className={styles.help}>Unsubscribed contacts and contacts without an email address are skipped automatically.</p>
        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2.2} /> {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
