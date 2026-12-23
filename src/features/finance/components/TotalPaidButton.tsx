"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { amountToAdd, exactCurrency, parseAmount, totalPaidError } from "../lib/total-paid";
import { paymentMethods, type TotalPaidInput, type TotalPaidResult } from "../types";
import styles from "./TotalPaidButton.module.scss";

type TotalPaidButtonProps = {
  client: { id: string; businessName: string };
  /** What the client has paid so far. */
  paid: number;
  onSave: (input: TotalPaidInput) => Promise<TotalPaidResult>;
};

/** The admin's own calendar day, "2026-12-09". */
const localDay = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
};

/** Sets a client's total paid by hand, for money received without an invoice. */
export function TotalPaidButton({ client, paid, onSave }: TotalPaidButtonProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ total: "", paidOn: "", method: paymentMethods[0] as string, note: "" });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const show = () => {
    setForm({ total: paid ? String(paid) : "", paidOn: localDay(), method: paymentMethods[0], note: "" });
    setError(null);
    setOpen(true);
  };
  const close = () => {
    if (!pending) setOpen(false);
  };
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setError(null);
  };

  const total = parseAmount(form.total);
  const adding = total === null ? 0 : amountToAdd(total, paid);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const problem = totalPaidError(total, paid) ?? (form.paidOn ? null : "Enter the date received.");
    if (problem) return setError(problem);
    startTransition(async () => {
      const res = await onSave({ ...form, clientId: client.id, previous: paid });
      if (res.ok) setOpen(false);
      else setError(res.error);
    });
  };

  return (
    <>
      <Button size="sm" icon="edit" onClick={show} aria-label={`Edit total paid by ${client.businessName}`}>
        Edit
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Total paid"
        description={`Type everything ${client.businessName} has paid you so far. No invoice needed.`}
        icon={<IconTile icon="dollar" tone="primary" size="lg" variant="solid" />}
        footer={
          <div className={styles.footer}>
            <Button type="button" onClick={close} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" form={`${id}-form`} variant="primary" icon="check" disabled={pending}>
              {pending ? "Saving…" : "Save total"}
            </Button>
          </div>
        }
      >
        <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
          <TextField
            id={`${id}-total`}
            label="Total received (USD)"
            required
            value={form.total}
            onChange={set("total")}
            placeholder="12500"
            autoComplete="off"
            hint={
              adding > 0
                ? `Adds a ${exactCurrency(adding)} payment to the ${exactCurrency(paid)} already recorded.`
                : `${exactCurrency(paid)} recorded so far.`
            }
          />
          <div className={styles.grid}>
            <TextField id={`${id}-date`} type="date" label="Date received" required value={form.paidOn} onChange={set("paidOn")} />
            <SelectField id={`${id}-method`} label="Paid by" options={paymentMethods} value={form.method} onChange={set("method")} />
          </div>
          <TextField
            id={`${id}-note`}
            label="Note"
            value={form.note}
            onChange={set("note")}
            placeholder="Payment received"
            autoComplete="off"
            hint="Optional. Shown with the payment on this profile and in Finance."
          />
          {error && (
            <p className={styles.error} role="alert">
              <Icon name="alert" size={14} strokeWidth={2.2} />
              <span>{error}</span>
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}
