"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField, type SelectOption } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { routes } from "@/config/routes";
import panel from "@/features/client-success/components/LeadImportPanel.module.scss";
import { cx } from "@/utils/cx";
import { contractLengths, monthKey, monthKeyLabel, startMonthOptions } from "../lib/contract";
import { clientStatuses, type ClientAccount, type ClientInput, type ClientResult } from "../types";
import styles from "./ClientFormModal.module.scss";

type ClientFormModalProps = {
  open: boolean;
  onClose: () => void;
  /** Active outreach packages from Finance → Products & Packages. */
  plans: { value: string; label: string }[];
  /** The client being edited; omit to add a new one. */
  client?: ClientAccount;
  onSubmit: (input: ClientInput) => Promise<ClientResult>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toInput = (c: ClientAccount | undefined, defaultPlan = ""): ClientInput => ({
  businessName: c?.businessName ?? "",
  displayName: c?.displayName ?? "",
  contactName: c?.primaryContact.name ?? "",
  contactRole: c?.primaryContact.role ?? "Owner",
  contactEmail: c?.primaryContact.email ?? "",
  planId: c?.planId ?? defaultPlan,
  contractStart: c?.contract?.startMonth ?? monthKey(),
  contractMonths: String(c?.contract?.months ?? 12),
  status: c?.status ?? clientStatuses[0],
});

/**
 * Popup to add or edit a client. Its sections follow the Clients table's
 * columns: Client, Primary contact, Plan & contract, Status.
 */
export function ClientFormModal({ open, onClose, plans, client, onSubmit }: ClientFormModalProps) {
  const id = useId();
  const editing = Boolean(client);
  const [form, setForm] = useState(() => toInput(client, plans[0]?.value));
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<{ clientId: string; businessName: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [months] = useState(() => startMonthOptions());

  const close = () => {
    setForm(toInput(client, plans[0]?.value));
    setError(null);
    setAdded(null);
    onClose();
  };

  // Keep values that aren't offered any more (an inactive package, an older start month) selectable.
  const planOptions: SelectOption[] = [
    ...(client && !plans.some((p) => p.value === client.planId) ? [{ value: client.planId, label: `${client.plan} (not active)` }] : []),
    ...plans,
  ];
  if (planOptions.length === 0) planOptions.push({ value: "", label: "No active packages" });
  const startOptions = months.some((m) => m.value === form.contractStart) ? months : [...months, { value: form.contractStart, label: monthKeyLabel(form.contractStart) }];
  const lengthOptions = contractLengths.map((n) => ({ value: String(n), label: `${n} months` }));

  const set = (field: keyof ClientInput) => (event: { target: { value: string } }) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.businessName.trim()) return setError("Enter the client’s business name.");
    if (!form.contactName.trim()) return setError("Enter the primary contact’s name.");
    if (!EMAIL.test(form.contactEmail.trim())) return setError("Enter a valid email for the primary contact.");
    if (!form.planId) return setError("Choose a package. Add one in Finance → Products & Packages first.");

    startTransition(async () => {
      const res = await onSubmit(form);
      if (!res.ok) return setError(res.error);
      if (editing) return onClose();
      setAdded({ clientId: res.clientId, businessName: res.businessName });
      setForm((prev) => toInput(undefined, prev.planId));
      document.getElementById(`${id}-business`)?.focus();
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title={editing ? `Edit ${client?.businessName}` : "Add client"}
      description={
        editing
          ? "Changes show on the Clients page, Client Progress and the client’s portal. The portal address stays the same."
          : "Create a client business and its portal. You can add their leads from Client Progress once it’s set up."
      }
      icon={<IconTile icon={editing ? "edit" : "userPlus"} tone="primary" size="lg" variant="solid" />}
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <section className={styles.section}>
          <h3 className={panel.stepTitle}>Client</h3>
          <div className={styles.grid}>
            <TextField id={`${id}-business`} label="Business name *" value={form.businessName} onChange={set("businessName")} placeholder="Lakeview Dental Group" autoComplete="off" />
            <TextField id={`${id}-display`} label="Short name" value={form.displayName} onChange={set("displayName")} placeholder="Shown in the portal nav" autoComplete="off" />
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={panel.stepTitle}>Primary contact</h3>
          <div className={styles.grid}>
            <TextField id={`${id}-contact`} label="Name *" value={form.contactName} onChange={set("contactName")} placeholder="Dr. Dana Reyes" autoComplete="off" />
            <TextField id={`${id}-role`} label="Role" value={form.contactRole} onChange={set("contactRole")} placeholder="Owner" autoComplete="off" />
            <TextField id={`${id}-email`} label="Email *" type="email" value={form.contactEmail} onChange={set("contactEmail")} placeholder="dana@practice.com" autoComplete="off" />
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={panel.stepTitle}>Plan & contract</h3>
          <div className={styles.grid}>
            <SelectField id={`${id}-plan`} label="Plan" options={planOptions} value={form.planId} onChange={set("planId")} />
            <SelectField id={`${id}-contract-start`} label="Contract starts" options={startOptions} value={form.contractStart} onChange={set("contractStart")} />
            <SelectField id={`${id}-contract-months`} label="Contract length" options={lengthOptions} value={form.contractMonths} onChange={set("contractMonths")} />
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={panel.stepTitle}>Status</h3>
          <div className={styles.grid}>
            <SelectField id={`${id}-status`} label="Status" hideLabel options={clientStatuses} value={form.status} onChange={set("status")} />
          </div>
        </section>

        {error && (
          <p className={panel.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}

        {added && (
          <div className={cx(panel.result, panel.resultOk)} role="status">
            <Icon name="checkCircle" size={18} strokeWidth={2} />
            <span className={panel.resultText}>
              Added <strong>{added.businessName}</strong>. It’s now in the client list.
            </span>
            <Button size="sm" icon="eye" href={routes.admin.clientPortal(added.clientId).dashboard}>
              View portal
            </Button>
          </div>
        )}

        <footer className={panel.footer}>
          <Button type="button" onClick={close}>
            {added ? "Done" : "Cancel"}
          </Button>
          <Button type="submit" variant="primary" icon={editing ? "check" : "plus"} disabled={pending}>
            {pending ? (editing ? "Saving…" : "Adding…") : editing ? "Save changes" : "Add client"}
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
