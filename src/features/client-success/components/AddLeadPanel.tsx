"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormFooter, FormSection } from "@/components/ui/FormSection";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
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
import type { ClientOption } from "./LeadImportPanel";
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

/**
 * Popup to enter one lead at a time for a chosen client. Open while mounted;
 * the client stays selected so several can be added in a row.
 */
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

  const formId = `${id}-form`;
  const clientOptions = [{ value: "", label: "Choose a client…" }, ...clients.map((c) => ({ value: c.id, label: c.name }))];

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Add new leads"
      description="Enter leads one at a time. Each one shows on the client’s portal Leads page, and that month’s total updates automatically."
      icon={<IconTile icon="userPlus" tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter
          note={
            added.length > 0 ? (
              <span className={styles.count}>
                <Icon name="checkDouble" size={14} strokeWidth={2} />
                {added.length} {added.length === 1 ? "lead" : "leads"} added
              </span>
            ) : (
              <>
                <span className={styles.req}>*</span> Required
              </>
            )
          }
          status={
            error
              ? { tone: "error", content: error }
              : added.length > 0
                ? {
                    tone: "success",
                    content: (
                      <>
                        <strong>{added[0].name}</strong> was added for {added[0].clientName}.
                      </>
                    ),
                    action: (
                      <Button size="sm" icon="eye" href={routes.admin.clientPortal(added[0].clientId).leads}>
                        View in portal
                      </Button>
                    ),
                  }
                : null
          }
        >
          <Button type="button" onClick={onClose}>
            {added.length ? "Done" : "Cancel"}
          </Button>
          <Button type="submit" form={formId} variant="primary" icon="plus" disabled={pending}>
            {pending ? "Adding…" : added.length ? "Add another lead" : "Add lead"}
          </Button>
        </FormFooter>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        <FormSection icon="building" title="Client" description="The practice this lead came in for." columns={1}>
          <SelectField
            id={`${id}-client`}
            label="Client"
            required
            options={clientOptions}
            value={clientId}
            onChange={(e) => (setClientId(e.target.value), setError(null))}
          />
        </FormSection>

        <FormSection icon="user" title="Contact" description="Who the lead is and how to reach them.">
          <FormSection.Wide>
            <TextField id={`${id}-name`} label="Full name" required value={lead.name} onChange={set("name")} placeholder="Jane Doe" autoComplete="off" />
          </FormSection.Wide>
          <TextField id={`${id}-phone`} label="Phone number" type="tel" value={lead.phone} onChange={set("phone")} placeholder="(503) 555-0100" autoComplete="off" />
          <TextField id={`${id}-email`} label="Email address" type="email" value={lead.email} onChange={set("email")} placeholder="jane@example.com" autoComplete="off" />
        </FormSection>

        <FormSection icon="target" title="Lead details" description="Where it came from and where it stands. Office, month and source carry over to the next lead.">
          <SelectField id={`${id}-office`} label="Office" options={offices} value={lead.office} onChange={set("office")} />
          <SelectField id={`${id}-month`} label="Month" options={months} value={lead.month} onChange={set("month")} />
          <SelectField id={`${id}-source`} label="Source" options={leadSources} value={lead.source} onChange={set("source")} />
          <SelectField id={`${id}-channel`} label="Business connect" options={businessConnects} value={lead.channel} onChange={set("channel")} />
          <SelectField id={`${id}-status`} label="Status" options={leadStatuses} value={lead.status} onChange={set("status")} />
          <SelectField id={`${id}-stage`} label="Stage" options={leadStages} value={lead.stage} onChange={set("stage")} />
        </FormSection>

        <FormSection icon="message" title="Notes" description="Optional context for the client’s team." columns={1}>
          <div className={styles.notes}>
            <label htmlFor={`${id}-notes`} className="sr-only">
              Notes
            </label>
            <textarea id={`${id}-notes`} className={styles.textarea} rows={3} value={lead.notes} onChange={set("notes")} placeholder="Where you met, what they need, best time to call…" />
          </div>
        </FormSection>
      </form>
    </Modal>
  );
}
