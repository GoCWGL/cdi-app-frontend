"use client";

import Link from "next/link";
import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormFooter, FormSection } from "@/components/ui/FormSection";
import { SelectField, TextField, type SelectOption } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { routes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { contractLengths, contractStatus, monthKey, monthKeyLabel, startMonthOptions } from "../lib/contract";
import { clientStatuses, type ClientAccount, type ClientInput, type ClientResult } from "../types";
import styles from "./ClientFormModal.module.scss";

type ClientFormModalProps = {
  open: boolean;
  onClose: () => void;
  /** Active products of any type from Finance → Products & Packages. */
  plans: { value: string; label: string }[];
  /** The client being edited; omit to add a new one. */
  client?: ClientAccount;
  onSubmit: (input: ClientInput) => Promise<ClientResult>;
  /** Turn an existing contact into a client: pre-fills the form and reports the new client. */
  convert?: {
    contactName: string;
    prefill: Partial<ClientInput>;
    onConverted: (result: { clientId: string; businessName: string }) => void;
  };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const statusHints: Record<(typeof clientStatuses)[number], string> = {
  Onboarding: "Portal and campaigns are being set up.",
  Active: "Campaigns are live and leads are coming in.",
  Inactive: "Paused or ended; campaigns are not running.",
};

const toInput = (c: ClientAccount | undefined, defaultPlan = "", prefill?: Partial<ClientInput>): ClientInput => ({
  ...emptyInput(c, defaultPlan),
  ...prefill,
});

const emptyInput = (c: ClientAccount | undefined, defaultPlan: string): ClientInput => ({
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
export function ClientFormModal({ open, onClose, plans, client, onSubmit, convert }: ClientFormModalProps) {
  const id = useId();
  const editing = Boolean(client);
  const [form, setForm] = useState(() => toInput(client, plans[0]?.value, convert?.prefill));
  const [error, setError] = useState<string | null>(null);
  /** The client just added: shown in the success popup after the form closes. */
  const [added, setAdded] = useState<Added | null>(null);
  const [pending, startTransition] = useTransition();
  const [months] = useState(() => startMonthOptions());

  // Also runs when the form closes itself after adding, so it leaves the success popup alone.
  const close = () => {
    setForm(toInput(client, plans[0]?.value, convert?.prefill));
    setError(null);
    onClose();
  };

  // Keep values that aren't offered any more (an inactive package, an older start month) selectable.
  const planOptions: SelectOption[] = [
    ...(client && !plans.some((p) => p.value === client.planId) ? [{ value: client.planId, label: `${client.plan} (not active)` }] : []),
    ...plans,
  ];
  const noPackages = planOptions.length === 0;
  if (noPackages) planOptions.push({ value: "", label: "No active packages" });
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
    if (!form.planId)
      return setError("Choose a package. Add one, or set one to Active, in Finance → Products & Packages.");

    startTransition(async () => {
      const res = await onSubmit(form);
      if (!res.ok) return setError(res.error);
      if (editing) return onClose();
      if (convert) {
        setError(null);
        return convert.onConverted({ clientId: res.clientId, businessName: res.businessName });
      }
      // Close the form, then confirm with the success popup.
      setAdded({
        clientId: res.clientId,
        businessName: res.businessName,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        plan: plans.find((p) => p.value === form.planId)?.label ?? "",
        status: form.status,
      });
      close();
    });
  };

  const term = contractStatus({ startMonth: form.contractStart, months: Number(form.contractMonths) });
  const formId = `${id}-form`;

  return (
    <>
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title={editing ? `Edit ${client?.businessName}` : convert ? `Convert ${convert.contactName} to a client` : "Add a new client"}
      description={
        editing
          ? "Changes show on the Clients page, Client Progress and the client’s portal. The portal address stays the same."
          : convert
            ? "We’ve filled in what we know from their contact record. Choose a package and contract to create their business profile and portal."
            : "Create the client’s business profile and portal. You can add their leads from Client Progress once it’s set up."
      }
      icon={<IconTile icon={editing ? "edit" : convert ? "briefcase" : "building"} tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter
          note={<><span className={styles.req}>*</span> Required</>}
          status={error ? { tone: "error", content: error } : null}
        >
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary" icon={editing ? "check" : "plus"} disabled={pending}>
            {pending ? (editing ? "Saving…" : convert ? "Converting…" : "Adding…") : editing ? "Save changes" : convert ? "Convert to client" : "Add client"}
          </Button>
        </FormFooter>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        <FormSection icon="building" title="Business" description="How the practice appears in the CRM and its portal.">
          <TextField id={`${id}-business`} label="Business name" required value={form.businessName} onChange={set("businessName")} placeholder="Lakeview Dental Group" autoComplete="off" />
          <TextField id={`${id}-display`} label="Short name" value={form.displayName} onChange={set("displayName")} placeholder="Lakeview" hint="Shown in the portal navigation." autoComplete="off" />
        </FormSection>

        <FormSection icon="user" title="Primary contact" description="The person who signs in to the client portal.">
          <TextField id={`${id}-contact`} label="Full name" required value={form.contactName} onChange={set("contactName")} placeholder="Dr. Dana Reyes" autoComplete="off" />
          <TextField id={`${id}-role`} label="Role" value={form.contactRole} onChange={set("contactRole")} placeholder="Owner" autoComplete="off" />
          <FormSection.Wide>
            <TextField id={`${id}-email`} label="Email address" required type="email" value={form.contactEmail} onChange={set("contactEmail")} placeholder="dana@practice.com" autoComplete="off" />
          </FormSection.Wide>
        </FormSection>

        <FormSection icon="receipt" title="Plan & contract" description="The package and how long they’ve signed up for.">
          <FormSection.Wide>
            <SelectField
              id={`${id}-plan`}
              label="Package"
              options={planOptions}
              value={form.planId}
              onChange={set("planId")}
            />
          </FormSection.Wide>
          {noPackages && (
            <FormSection.Wide>
              <p className={styles.noPackages} role="note">
                <Icon name="alert" size={15} strokeWidth={2} />
                <span>
                  Only <strong>active</strong> products can be a client’s plan. Add one, or set an existing one to Active, in{" "}
                  <Link href={routes.admin.products} onClick={close}>
                    Products &amp; Packages
                  </Link>
                  .
                </span>
              </p>
            </FormSection.Wide>
          )}
          <SelectField id={`${id}-contract-start`} label="Contract starts" options={startOptions} value={form.contractStart} onChange={set("contractStart")} />
          <SelectField id={`${id}-contract-months`} label="Contract length" options={lengthOptions} value={form.contractMonths} onChange={set("contractMonths")} />
          {term && (
            <FormSection.Wide>
              <p className={styles.term}>
                <Icon name="calendar" size={15} strokeWidth={2} />
                <span>
                  Runs <strong>{term.startLabel}</strong> through <strong>{term.endLabel}</strong>
                </span>
                <span className={styles.termMonths}>{term.total} months</span>
              </p>
            </FormSection.Wide>
          )}
        </FormSection>

        <FormSection icon="checkCircle" title="Status" description="Where the client is in getting set up, or whether they are inactive.">
          <FormSection.Wide>
            <fieldset className={styles.statuses}>
              <legend className="sr-only">Status</legend>
              {clientStatuses.map((status) => (
                <label key={status} className={cx(styles.statusOption, form.status === status && styles.statusChecked)}>
                  <input type="radio" name={`${id}-status`} value={status} checked={form.status === status} onChange={set("status")} className={styles.radio} />
                  <span className={styles.statusText}>
                    <span className={styles.statusName}>{status}</span>
                    <span className={styles.statusHint}>{statusHints[status]}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </FormSection.Wide>
        </FormSection>
      </form>
    </Modal>

    <Modal
      open={added !== null}
      onClose={() => setAdded(null)}
      title="Client added"
      description={added ? `${added.businessName} is set up with a business profile and portal.` : undefined}
      icon={<IconTile icon="checkCircle" tone="success" size="lg" variant="solid" />}
      footer={
        <span className={styles.successActions}>
          <Button type="button" onClick={() => setAdded(null)}>
            Done
          </Button>
          {added && (
            <Button variant="primary" icon="arrowRight" href={routes.admin.clientProfile(added.clientId).overview}>
              View profile
            </Button>
          )}
        </span>
      }
    >
      {added && (
        <div className={styles.success}>
          <dl className={styles.successList}>
            <div>
              <dt>Primary contact</dt>
              <dd>
                {added.contactName}
                <span>{added.contactEmail}</span>
              </dd>
            </div>
            <div>
              <dt>Package</dt>
              <dd>{added.plan || "—"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{added.status}</dd>
            </div>
          </dl>
          <p className={styles.successNext}>
            <Icon name="mail" size={15} strokeWidth={2} />
            <span>
              Next, open their profile to email {added.contactName.split(" ")[0] || "them"} a portal login.
            </span>
          </p>
        </div>
      )}
    </Modal>
    </>
  );
}

type Added = {
  clientId: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  plan: string;
  status: string;
};
