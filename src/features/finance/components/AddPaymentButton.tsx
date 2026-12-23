"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { localDay } from "../lib/local-day";
import { exactCurrency, parseAmount, paymentError } from "../lib/total-paid";
import { paymentMethods, type AddPaymentInput, type AddPaymentResult } from "../types";
import styles from "./TotalPaidButton.module.scss";

/** A sent or overdue invoice the payment can settle. */
export type OpenInvoice = { id: string; number: string; description: string; amount: number };

type AddPaymentButtonProps = {
  client: { id: string; businessName: string };
  openInvoices: OpenInvoice[];
  onAdd: (input: AddPaymentInput) => Promise<AddPaymentResult>;
};

const emptyForm = { amount: "", paidOn: "", method: paymentMethods[0] as string, invoiceId: "", note: "" };

/** Records one payment received from a client by hand, on its own or against an open invoice. */
export function AddPaymentButton({ client, openInvoices, onAdd }: AddPaymentButtonProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const show = () => {
    setForm({ ...emptyForm, paidOn: localDay() });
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
  /** Choosing an invoice fills in its amount, which can still be changed. */
  const chooseInvoice = (event: { target: { value: string } }) => {
    const next = openInvoices.find((i) => i.id === event.target.value);
    setForm((prev) => ({ ...prev, invoiceId: next?.id ?? "", amount: next ? String(next.amount) : prev.amount }));
    setError(null);
  };

  const amount = parseAmount(form.amount);
  const invoice = openInvoices.find((i) => i.id === form.invoiceId);
  const invoiceHint = !invoice
    ? "Optional. Leave as “No invoice” for money received without one."
    : amount !== null && amount >= invoice.amount
      ? `Marks ${invoice.number} as paid. A payment on an invoice can’t be removed later.`
      : `Less than the ${exactCurrency(invoice.amount)} due, so ${invoice.number} stays open. A payment on an invoice can’t be removed later.`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const problem = paymentError(amount) ?? (form.paidOn ? null : "Enter the date received.");
    if (problem) return setError(problem);
    startTransition(async () => {
      const res = await onAdd({ ...form, clientId: client.id });
      if (res.ok) setOpen(false);
      else setError(res.error);
    });
  };

  return (
    <>
      <Button size="sm" variant="primary" icon="plus" onClick={show}>
        Add payment
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Add a payment"
        description={`Record money received from ${client.businessName}. It’s added to their total paid and to Finance.`}
        icon={<IconTile icon="dollar" tone="primary" size="lg" variant="solid" />}
        footer={
          <div className={styles.footer}>
            <Button type="button" onClick={close} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" form={`${id}-form`} variant="primary" icon="plus" disabled={pending}>
              {pending ? "Adding…" : "Add payment"}
            </Button>
          </div>
        }
      >
        <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
          {openInvoices.length > 0 && (
            <SelectField
              id={`${id}-invoice`}
              label="For invoice"
              options={[{ value: "", label: "No invoice" }, ...openInvoices.map((i) => ({ value: i.id, label: `${i.number} · ${i.description} · ${exactCurrency(i.amount)}` }))]}
              value={form.invoiceId}
              onChange={chooseInvoice}
              hint={invoiceHint}
            />
          )}
          <TextField id={`${id}-amount`} label="Amount received (USD)" required value={form.amount} onChange={set("amount")} placeholder="2500" autoComplete="off" />
          <div className={styles.grid}>
            <TextField id={`${id}-date`} type="date" label="Date received" required value={form.paidOn} onChange={set("paidOn")} />
            <SelectField id={`${id}-method`} label="Paid by" options={paymentMethods} value={form.method} onChange={set("method")} />
          </div>
          <TextField
            id={`${id}-note`}
            label="Description"
            value={form.note}
            onChange={set("note")}
            placeholder={invoice ? `Payment for ${invoice.number}` : "Payment received"}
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
