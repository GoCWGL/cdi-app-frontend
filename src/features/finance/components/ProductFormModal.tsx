"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { CUSTOM_KIND, productBillings, productKinds, productStatuses, type Product, type ProductInput, type ProductResult } from "../types";
import styles from "./ProductFormModal.module.scss";

type ProductFormModalProps = {
  open: boolean;
  onClose: () => void;
  /** Built-in types plus custom ones already in use. */
  kinds: string[];
  /** The product being edited; omit to create a new one. */
  product?: Product;
  onSubmit: (input: ProductInput) => Promise<ProductResult>;
};

const toInput = (p?: Product): ProductInput => ({
  name: p?.name ?? "",
  kind: p?.kind ?? productKinds[0],
  customKind: "",
  description: p?.description ?? "",
  price: p ? String(p.price) : "",
  billing: p?.billing ?? productBillings[0],
  includes: p?.includes.join("\n") ?? "",
  status: p?.status ?? productStatuses[0],
});

/** Popup form to create or edit a product or package. */
export function ProductFormModal({ open, onClose, kinds, product, onSubmit }: ProductFormModalProps) {
  const id = useId();
  const editing = Boolean(product);
  const [form, setForm] = useState(() => toInput(product));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setForm(toInput(product));
    setError(null);
    onClose();
  };

  const isCustom = form.kind === CUSTOM_KIND;
  // Mirrors the CRM Server's rule: any active product can be a client's plan.
  const statusHint = form.status === "Active" ? "Offered as a plan when you add or edit a client." : "Not offered to clients until it’s Active.";
  const billingOptions = productBillings.includes(form.billing as (typeof productBillings)[number]) ? productBillings : [form.billing, ...productBillings];
  const kindOptions = [...kinds.map((k) => ({ value: k, label: k })), { value: CUSTOM_KIND, label: "Custom…" }];

  const set = (field: keyof ProductInput) => (event: { target: { value: string } }) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const price = Number(form.price.replace(/[$,]/g, ""));
    if (!form.name.trim()) return setError("Enter a product name.");
    if (isCustom && !form.customKind.trim()) return setError("Enter a name for the custom type.");
    if (!Number.isFinite(price) || price <= 0) return setError("Enter a price greater than $0.");

    startTransition(async () => {
      const res = await onSubmit(form);
      if (!res.ok) return setError(res.error);
      if (editing) {
        setError(null);
        onClose();
      } else close();
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title={editing ? `Edit ${product?.name}` : "New product"}
      description={
        editing
          ? "Changes show on this page and on the Clients page."
          : "Add a package, event or add-on. Every active product becomes a plan option when you add a client."
      }
      icon={<IconTile icon={editing ? "edit" : "tag"} tone="primary" size="lg" variant="solid" />}
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.grid}>
          <TextField id={`${id}-name`} label="Name *" value={form.name} onChange={set("name")} placeholder="Community Growth Pro" autoComplete="off" className={styles.wide} />
          <SelectField
            id={`${id}-kind`}
            label="Type"
            options={kindOptions}
            value={form.kind}
            onChange={(e) => {
              set("kind")(e);
              if (e.target.value === CUSTOM_KIND) requestAnimationFrame(() => document.getElementById(`${id}-custom`)?.focus());
            }}
          />
          {isCustom && (
            <TextField id={`${id}-custom`} label="Custom type *" value={form.customKind} onChange={set("customKind")} placeholder="Workshop, Sponsorship…" autoComplete="off" />
          )}
          <SelectField id={`${id}-status`} label="Status" options={productStatuses} value={form.status} onChange={set("status")} hint={statusHint} />
          <TextField id={`${id}-price`} label="Price (USD) *" value={form.price} onChange={set("price")} placeholder="2800" autoComplete="off" />
          <SelectField id={`${id}-billing`} label="Billing" options={billingOptions} value={form.billing} onChange={set("billing")} />
        </div>

        <div className={styles.area}>
          <label htmlFor={`${id}-desc`} className={styles.label}>
            Description
          </label>
          <textarea id={`${id}-desc`} className={styles.textarea} rows={2} value={form.description} onChange={set("description")} placeholder="What the practice gets, in a sentence." />
        </div>

        <div className={styles.area}>
          <label htmlFor={`${id}-includes`} className={styles.label}>
            What’s included <span className={styles.hint}>· one per line</span>
          </label>
          <textarea
            id={`${id}-includes`}
            className={styles.textarea}
            rows={4}
            value={form.includes}
            onChange={set("includes")}
            placeholder={"2 community events / month\nReferral partner outreach\nMonthly results report"}
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}

        <footer className={styles.footer}>
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon={editing ? "check" : "plus"} disabled={pending}>
            {pending ? (editing ? "Saving…" : "Adding…") : editing ? "Save changes" : "Add product"}
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
