"use client";

import { useId, useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { FormFooter } from "@/components/ui/FormSection";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { describeLines, invoiceTotal, priceLines } from "../lib/invoice-lines";
import {
  paymentTerms,
  type BillableClient,
  type InvoiceCollection,
  type InvoiceResult,
  type NewInvoiceInput,
  type Product,
} from "../types";
import { ProductPicker } from "./ProductPicker";
import styles from "./NewInvoiceModal.module.scss";

type NewInvoiceModalProps = {
  open: boolean;
  onClose: () => void;
  clients: BillableClient[];
  /** Active products and packages from Products & Packages. */
  products: Product[];
  stripeConnected: boolean;
  onCreate: (input: NewInvoiceInput) => Promise<InvoiceResult>;
};

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return isoDay(d);
};
const dayLabel = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const money = (amount: number) => (Number.isInteger(amount) ? formatCurrency(amount) : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount));

type Form = { clientId: string; issued: string; terms: string; productId: string; description: string; collection: InvoiceCollection };

const blank = (): Form => ({ clientId: "", issued: isoDay(new Date()), terms: "15", productId: "", description: "", collection: "manual" });

/** Popup to bill a practice for products and packages from the catalog. */
export function NewInvoiceModal({ open, onClose, clients, products, stripeConnected, onCreate }: NewInvoiceModalProps) {
  const id = useId();
  const formId = `${id}-form`;
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const due = addDays(form.issued || isoDay(new Date()), Number(form.terms));
  // One product per invoice.
  const priced = useMemo(() => (form.productId ? (priceLines([{ productId: form.productId, quantity: 1 }], products) ?? []) : []), [form.productId, products]);
  const total = invoiceTotal(priced);

  const update = (patch: Partial<Form>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setError(null);
  };

  // Picking a practice before a product selects the package they're on.
  const chooseClient = (clientId: string) => {
    const planId = clients.find((c) => c.id === clientId)?.planId;
    const usePlan = !form.productId && planId && products.some((p) => p.id === planId);
    update({ clientId, ...(usePlan ? { productId: planId } : {}) });
  };

  const close = () => {
    setForm(blank());
    setError(null);
    onClose();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const send = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "send";
    if (!form.clientId) return setError("Choose the practice to bill.");
    if (!form.issued) return setError("Enter the issue date.");
    if (!form.productId) return setError("Choose the product or package to bill for.");
    if (form.collection === "stripe" && !stripeConnected) return setError("Connect Stripe in Integrations first, or record the payment manually.");

    startTransition(async () => {
      const res = await onCreate({ clientId: form.clientId, issued: form.issued, due, productId: form.productId, description: form.description, collection: form.collection, send });
      if (!res.ok) return setError(res.error);
      close();
    });
  };

  const clientOptions = [{ value: "", label: clients.length ? "Choose a practice…" : "No practices yet" }, ...clients.map((c) => ({ value: c.id, label: c.name }))];

  const clientName = clients.find((c) => c.id === form.clientId)?.name;
  const termsLabel = paymentTerms.find((t) => t.value === form.terms)?.label ?? "";
  const line = priced[0];
  const stripe = form.collection === "stripe";

  return (
    <Modal
      open={open}
      onClose={close}
      size="xl"
      title="New invoice"
      description="Bill a practice for one of your products or packages. Prices come from Products & Packages."
      icon={<IconTile icon="receipt" tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter
          note={
            <span className={styles.footTotal}>
              <span className={styles.footLabel}>Total due</span>
              <strong>{money(total)}</strong>
            </span>
          }
          status={error ? { tone: "error", content: error } : null}
        >
          <Button type="button" variant="glass" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={formId} value="draft" icon="file" disabled={pending}>
            Save as draft
          </Button>
          <Button type="submit" form={formId} value="send" variant="primary" icon="send" raised disabled={pending}>
            {pending ? "Creating…" : stripe ? "Create & email" : "Create & send"}
          </Button>
        </FormFooter>
      }
    >
      <div className={styles.layout}>
        <form id={formId} onSubmit={submit} noValidate className={styles.form}>
          <section className={styles.block} aria-labelledby={`${id}-h-bill`}>
            <header className={styles.blockHead}>
              <span className={styles.step}>1</span>
              <h3 id={`${id}-h-bill`} className={styles.blockTitle}>
                Bill to
              </h3>
            </header>
            <div className={styles.grid}>
              <SelectField id={`${id}-client`} label="Practice" required options={clientOptions} value={form.clientId} onChange={(e) => chooseClient(e.target.value)} className={styles.full} />
              <TextField id={`${id}-issued`} type="date" label="Issue date" required value={form.issued} onChange={(e) => update({ issued: e.target.value })} />
              <SelectField id={`${id}-terms`} label="Payment terms" options={paymentTerms} value={form.terms} onChange={(e) => update({ terms: e.target.value })} hint={`Due ${dayLabel(due)}`} />
            </div>
          </section>

          <section className={styles.block} aria-labelledby={`${id}-h-item`}>
            <header className={styles.blockHead}>
              <span className={styles.step}>2</span>
              <h3 id={`${id}-h-item`} className={styles.blockTitle}>
                Product or package
              </h3>
            </header>
            {products.length === 0 ? (
              <div className={styles.empty}>
                <Icon name="layers" size={18} strokeWidth={2} />
                <p>No active products or packages yet.</p>
                <Link href={routes.admin.products} className={styles.link}>
                  Create one in Products & Packages <Icon name="arrowRight" size={13} strokeWidth={2} />
                </Link>
              </div>
            ) : (
              <div className={styles.grid}>
                <div className={styles.full}>
                  <ProductPicker id={`${id}-product`} label="Item" required products={products} value={form.productId} onChange={(productId) => update({ productId })} hint="One per invoice." />
                </div>
                <TextField
                  id={`${id}-description`}
                  label="Description"
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  placeholder={line ? describeLines(priced) : "Shown on the invoice"}
                  hint="Optional. Leave blank to use the product name."
                  autoComplete="off"
                  className={styles.full}
                />
              </div>
            )}
          </section>

          <section className={styles.block} aria-labelledby={`${id}-h-pay`}>
            <header className={styles.blockHead}>
              <span className={styles.step}>3</span>
              <h3 id={`${id}-h-pay`} className={styles.blockTitle}>
                Payment method
              </h3>
            </header>
            <div className={styles.methods} role="radiogroup" aria-labelledby={`${id}-h-pay`}>
              <label className={cx(styles.method, stripe && styles.methodOn, !stripeConnected && styles.methodOff)}>
                <input type="radio" className="sr-only" name={`${id}-collection`} value="stripe" checked={stripe} disabled={!stripeConnected} onChange={() => update({ collection: "stripe" })} />
                <span className={styles.methodTop}>
                  <span className={styles.methodIcon}>
                    <Icon name="card" size={16} strokeWidth={2} />
                  </span>
                  {stripeConnected ? (
                    <Badge tone="success" size="sm">
                      Connected
                    </Badge>
                  ) : (
                    <Badge size="sm">Not connected</Badge>
                  )}
                  <span className={styles.radio} aria-hidden="true" />
                </span>
                <span className={styles.methodName}>Card or bank via Stripe</span>
                <span className={styles.methodSub}>
                  {stripeConnected ? (
                    "Emails a secure payment link and marks the invoice paid automatically."
                  ) : (
                    <>
                      <Link href={routes.admin.integrations} className={styles.link}>
                        Connect Stripe
                      </Link>{" "}
                      to accept card and ACH payments online.
                    </>
                  )}
                </span>
              </label>
              <label className={cx(styles.method, !stripe && styles.methodOn)}>
                <input type="radio" className="sr-only" name={`${id}-collection`} value="manual" checked={!stripe} onChange={() => update({ collection: "manual" })} />
                <span className={styles.methodTop}>
                  <span className={styles.methodIcon}>
                    <Icon name="receiptShort" size={16} strokeWidth={2} />
                  </span>
                  <span className={styles.radio} aria-hidden="true" />
                </span>
                <span className={styles.methodName}>Record manually</span>
                <span className={styles.methodSub}>Checks, bank transfers or cash. Mark it paid when the money arrives.</span>
              </label>
            </div>
          </section>
        </form>

        <aside className={styles.preview} aria-label="Invoice preview">
          <div className={styles.paper}>
            <header className={styles.paperHead}>
              <div>
                <p className={styles.eyebrow}>Invoice</p>
                <p className={styles.paperNumber}>Number assigned on save</p>
              </div>
              <span className={styles.draftTag}>Preview</span>
            </header>

            <dl className={styles.meta}>
              <div className={styles.metaWide}>
                <dt>Billed to</dt>
                <dd>{clientName ?? <span className={styles.placeholder}>Choose a practice</span>}</dd>
              </div>
              <div>
                <dt>Issued</dt>
                <dd>{form.issued ? dayLabel(form.issued) : "—"}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd>{dayLabel(due)}</dd>
              </div>
              <div>
                <dt>Terms</dt>
                <dd>{termsLabel}</dd>
              </div>
            </dl>

            <div className={styles.lines}>
              <div className={styles.linesHead}>
                <span>Item</span>
                <span>Amount</span>
              </div>
              {line ? (
                <div className={styles.lineRow}>
                  <span className={styles.lineMain}>
                    <span className={styles.lineName}>{form.description.trim() || line.product.name}</span>
                    <span className={styles.lineSub}>
                      {line.product.kind} · {line.product.billing}
                    </span>
                  </span>
                  <span className={styles.lineAmount}>{money(line.total)}</span>
                </div>
              ) : (
                <p className={styles.lineEmpty}>Choose a product or package</p>
              )}
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{money(total)}</span>
              </div>
              <div className={cx(styles.totalRow, styles.grand)}>
                <span>Total due</span>
                <span>{money(total)}</span>
              </div>
            </div>

            <footer className={styles.paperFoot}>
              <Icon name={stripe ? "lock" : "receiptShort"} size={14} strokeWidth={2} />
              {stripe ? "Pay online by card or bank (Stripe)" : "Payment recorded manually"}
            </footer>
          </div>
        </aside>
      </div>
    </Modal>
  );
}
