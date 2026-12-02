"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { routes } from "@/config/routes";
import { monthBucket, recentMonthBuckets } from "@/features/leads/lib/lead-month";
import {
  businessConnects,
  leadSources,
  leadStages,
  leadStatuses,
  offices,
  type LeadImportResult,
  type LeadImportRow,
} from "@/features/leads/types";
import { cx } from "@/utils/cx";
import type { ClientOption } from "./LeadImportPanel";
import panel from "./LeadImportPanel.module.scss";
import styles from "./AddLeadPanel.module.scss";

type AddLeadPanelProps = {
  clients: ClientOption[];
  initialClientId: string;
  onAdd: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
  onClose: () => void;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_SOURCE = "Community event";

const emptyLead = (): Required<LeadImportRow> => ({
  office: offices[0],
  month: monthBucket(),
  name: "",
  channel: businessConnects[0],
  phone: "",
  email: "",
  status: leadStatuses[0],
  stage: leadStages[0],
  source: DEFAULT_SOURCE,
  notes: "",
});

type Added = { key: number; name: string; clientId: string; clientName: string };

/** Enter one lead at a time for a chosen client. The client stays selected so several can be added in a row. */
export function AddLeadPanel({ clients, initialClientId, onAdd, onClose }: AddLeadPanelProps) {
  const id = useId();
  const [clientId, setClientId] = useState(initialClientId);
  const [lead, setLead] = useState(emptyLead);
  const [months] = useState(() => recentMonthBuckets());
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<Added[]>([]);
  const [pending, startTransition] = useTransition();

  const client = clients.find((c) => c.id === clientId);
  const set = (field: keyof LeadImportRow) => (event: { target: { value: string } }) => {
    setLead((prev) => ({ ...prev, [field]: event.target.value }));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!client) return setError("Choose which client this lead is for.");
    if (!lead.name.trim()) return setError("Enter the contact / lead name.");
    if (lead.email.trim() && !EMAIL.test(lead.email.trim())) return setError("That email address doesn’t look right.");

    startTransition(async () => {
      const res = await onAdd(client.id, [lead]);
      if (!res.ok) return setError(res.error);
      setAdded((prev) => [{ key: Date.now(), name: lead.name.trim(), clientId: client.id, clientName: client.name }, ...prev]);
      // Keep office, month and source: leads entered together usually share them.
      setLead((prev) => ({ ...emptyLead(), office: prev.office, month: prev.month, source: prev.source }));
      document.getElementById(`${id}-name`)?.focus();
    });
  };

  return (
    <Card as="section" padding="lg" aria-labelledby={`${id}-title`} className={`${panel.panel} u-rise u-delay-2`}>
      <header className={panel.head}>
        <span className={panel.headIcon}>
          <Icon name="userPlus" size={20} strokeWidth={2} />
        </span>
        <div className={panel.headText}>
          <h2 id={`${id}-title`} className={panel.title}>
            Add leads
          </h2>
          <p className={panel.sub}>Enter leads one at a time. Each one appears on the chosen client’s portal Leads page, and the month’s total updates on its own.</p>
        </div>
        <button type="button" className={panel.close} onClick={onClose} aria-label="Close add leads">
          ×
        </button>
      </header>

      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.client}>
          <label htmlFor={`${id}-client`} className={panel.stepTitle}>
            Client
          </label>
          <select
            id={`${id}-client`}
            className={panel.select}
            value={clientId}
            onChange={(e) => (setClientId(e.target.value), setError(null))}
            required
          >
            <option value="">Choose a client…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.grid}>
          <SelectField id={`${id}-office`} label="Office" options={offices} value={lead.office} onChange={set("office")} />
          <SelectField id={`${id}-month`} label="Month" options={months} value={lead.month} onChange={set("month")} />
          <TextField id={`${id}-name`} label="Contact / Lead name *" value={lead.name} onChange={set("name")} placeholder="Jane Doe" autoComplete="off" />
          <SelectField id={`${id}-channel`} label="Business connect" options={businessConnects} value={lead.channel} onChange={set("channel")} />
          <TextField id={`${id}-phone`} label="Contact number" type="tel" value={lead.phone} onChange={set("phone")} placeholder="(503) 555-0100" autoComplete="off" />
          <TextField id={`${id}-email`} label="Email" type="email" value={lead.email} onChange={set("email")} placeholder="jane@example.com" autoComplete="off" />
          <SelectField id={`${id}-status`} label="Status" options={leadStatuses} value={lead.status} onChange={set("status")} />
          <SelectField id={`${id}-stage`} label="Stage" options={leadStages} value={lead.stage} onChange={set("stage")} />
          <SelectField id={`${id}-source`} label="Source" options={leadSources} value={lead.source} onChange={set("source")} />
          <div className={styles.notes}>
            <label htmlFor={`${id}-notes`} className={styles.label}>
              Notes
            </label>
            <textarea id={`${id}-notes`} className={styles.textarea} rows={3} value={lead.notes} onChange={set("notes")} placeholder="Where you met, what they need…" />
          </div>
        </div>

        {error && (
          <p className={panel.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}

        {added.length > 0 && (
          <div className={cx(panel.result, panel.resultOk)} role="status">
            <Icon name="checkCircle" size={18} strokeWidth={2} />
            <span className={panel.resultText}>
              Added <strong>{added[0].name}</strong> for {added[0].clientName}
              {added.length > 1 && ` · ${added.length} leads added so far`}.
            </span>
            <Button size="sm" icon="eye" href={routes.admin.clientPortal(added[0].clientId).leads}>
              See it in their portal
            </Button>
          </div>
        )}

        <footer className={panel.footer}>
          <Button type="button" onClick={onClose}>
            {added.length ? "Done" : "Cancel"}
          </Button>
          <Button type="submit" variant="primary" icon="plus" disabled={pending}>
            {pending ? "Adding…" : client ? `Add lead to ${client.name}` : "Add lead"}
          </Button>
        </footer>
      </form>
    </Card>
  );
}
