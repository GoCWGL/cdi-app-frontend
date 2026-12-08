"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { cx } from "@/utils/cx";
import { createCampaign } from "../actions/campaigns";
import { renderEmailHtml, templates } from "../lib/email-design";
import styles from "./CampaignModals.module.scss";

/** Name a campaign, pick a starting template, then open it in the designer. */
export function NewCampaignModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const id = useId();
  const router = useRouter();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState(templates[1].id);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the campaign a name.");
    const t = templates.find((x) => x.id === template) ?? templates[0];
    const design = t.design();
    setError(null);
    startTransition(async () => {
      const res = await createCampaign({ name: name.trim(), subject: t.subject, design, html: renderEmailHtml(design, { subject: t.subject }) });
      if (!res.ok) return setError(res.error);
      router.push(routes.admin.emailCampaign(res.campaign.id));
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="New campaign"
      description="Name it and pick a starting point. You’ll design it next."
      icon={<IconTile icon="mail" tone="primary" />}
      footer={
        <>
          <Button variant="glass" size="md" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon="arrowRight" disabled={pending}>
            {pending ? "Creating…" : "Design email"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.field}>
          <span>Campaign name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="e.g. January newsletter" autoFocus />
          <small>Only your team sees this.</small>
        </label>
        <fieldset className={styles.templates}>
          <legend>Start from</legend>
          {templates.map((t) => (
            <label key={t.id} className={cx(styles.template, template === t.id && styles.picked)}>
              <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} className="sr-only" />
              <span className={styles.templateIcon}>
                <Icon name={t.id === "blank" ? "plus" : t.id === "event" ? "calendar" : t.id === "announcement" ? "megaphone" : "mail"} size={18} strokeWidth={2} />
              </span>
              <strong>{t.name}</strong>
              <small>{t.description}</small>
            </label>
          ))}
        </fieldset>
        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2.2} /> {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
