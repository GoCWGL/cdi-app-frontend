"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { saveSenderSettings } from "../actions/campaigns";
import type { SenderSettings } from "../types";
import styles from "./CampaignModals.module.scss";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

type Props = { open: boolean; sender: SenderSettings; onClose: () => void; onSaved: (s: SenderSettings) => void };

/** The From name, From email and Reply-To every new campaign starts with. */
export function SenderSettingsModal({ open, sender, onClose, onSaved }: Props) {
  const id = useId();
  const [state, setState] = useState(sender);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const set = (key: keyof SenderSettings, value: string) => setState((s) => ({ ...s, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = { fromName: state.fromName.trim(), fromEmail: state.fromEmail.trim(), replyTo: state.replyTo.trim() };
    if (!next.fromName) return setError("Enter a From name.");
    if (!isEmail(next.fromEmail)) return setError("Enter a valid From email.");
    if (next.replyTo && !isEmail(next.replyTo)) return setError("Enter a valid Reply-To email, or leave it empty.");
    setError(null);
    startTransition(async () => {
      const res = await saveSenderSettings(next);
      if (!res.ok) return setError(res.error);
      onSaved(res.sender);
      onClose();
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sender settings"
      description="Who your campaigns come from. New campaigns start with these; each campaign can still change them."
      icon={<IconTile icon="send" tone="primary" />}
      footer={
        <>
          <Button variant="glass" size="md" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon="check" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.field}>
          <span>From name</span>
          <input value={state.fromName} onChange={(e) => set("fromName", e.target.value)} maxLength={80} placeholder="e.g. Emmie at Champion" autoFocus />
          <small>What people see in their inbox before they open it.</small>
        </label>
        <label className={styles.field}>
          <span>From email</span>
          <input type="email" value={state.fromEmail} onChange={(e) => set("fromEmail", e.target.value)} maxLength={254} placeholder="news@yourdomain.com" />
          <small>Use an address on a domain your email provider is set up to send for, or messages may land in spam.</small>
        </label>
        <label className={styles.field}>
          <span>Reply-To (optional)</span>
          <input type="email" value={state.replyTo} onChange={(e) => set("replyTo", e.target.value)} maxLength={254} placeholder="Where replies go, if not the From email" />
        </label>
        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2.2} /> {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
