import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

export const productKinds = ["Outreach package", "Add-on", "Event", "Marketing assets"] as const;
/** A built-in kind, or a custom one an admin typed. */
export type ProductKind = (typeof productKinds)[number] | (string & {});

/** Type select value meaning "type my own". */
export const CUSTOM_KIND = "__custom__";

export const productBillings = ["per month", "one-time", "per event", "per year"] as const;
export const productStatuses = ["Active", "Draft"] as const;

export type Product = {
  id: string;
  name: string;
  kind: ProductKind;
  description: string;
  price: number;
  billing: string;
  activeClients: number;
  includes: string[];
  icon: IconName;
  tone: Tone;
  featured?: boolean;
  status: (typeof productStatuses)[number];
};

export type ProductsData = { kpis: KpiItem[]; products: Product[] };

/** What the admin enters to create or edit a product or package. */
export type ProductInput = {
  name: string;
  kind: string;
  /** Used when kind is CUSTOM_KIND. */
  customKind: string;
  description: string;
  price: string;
  billing: string;
  includes: string;
  status: string;
};

export type ProductResult = { ok: true; name: string } | { ok: false; error: string };

export type InvoiceStatus = "Draft" | "Sent" | "Overdue" | "Paid";

export type Invoice = {
  id: string;
  number: string;
  client: string;
  description: string;
  issued: string;
  due: string;
  amount: number;
  status: InvoiceStatus;
};

export type InvoicesData = { kpis: KpiItem[]; invoices: Invoice[] };

/** Days until an invoice is due. */
export const paymentTerms = [
  { value: "0", label: "Due on receipt" },
  { value: "7", label: "Net 7" },
  { value: "15", label: "Net 15" },
  { value: "30", label: "Net 30" },
] as const;

/**
 * How the practice pays. "stripe" sends a hosted Stripe invoice (card / ACH);
 * "manual" records the invoice and a payment is logged by hand.
 */
export type InvoiceCollection = "manual" | "stripe";

/** One product or package on an invoice. Its price always comes from the catalog. */
export type InvoiceLineInput = { productId: string; quantity: number };

/** What the admin enters in the New invoice popup. */
export type NewInvoiceInput = {
  clientId: string;
  /** ISO dates, "2026-12-09". */
  issued: string;
  due: string;
  /** The one product or package on the invoice. */
  productId: string;
  /** Optional; the product name is used when blank. */
  description: string;
  collection: InvoiceCollection;
  /** True: mark it Sent (and, with Stripe, email it). False: save as a draft. */
  send: boolean;
};

export type InvoiceResult = { ok: true; number: string; sent: boolean } | { ok: false; error: string };

/** A practice the admin can bill, with the package it's on. */
export type BillableClient = { id: string; name: string; planId: string };

export type PaymentStatus = "Succeeded" | "Pending" | "Failed" | "Refunded";

export type Payment = {
  id: string;
  date: string;
  /** Client account id, used to total what each client has paid. */
  clientId: string;
  client: string;
  /** The invoice it pays, or null when it was recorded without one. */
  invoiceId: string | null;
  description: string;
  method: string;
  amount: number;
  status: PaymentStatus;
};

/** How money received outside an invoice came in. */
export const paymentMethods = ["Bank transfer", "Check", "Cash", "Card", "Other"] as const;

/** What the admin enters to set a client's total paid by hand. */
export type TotalPaidInput = {
  clientId: string;
  /** The new total, as typed: "$12,500" or "12500.50". */
  total: string;
  /** The total the popup was opened with, so a payment recorded meanwhile isn't counted twice. */
  previous: number;
  /** ISO date, "2026-12-09". */
  paidOn: string;
  method: string;
  /** Optional; shown as the payment's description. */
  note: string;
};

/** What the admin enters to record one payment by hand. */
export type AddPaymentInput = {
  clientId: string;
  /** As typed: "$2,500" or "2500.50". */
  amount: string;
  /** ISO date, "2026-12-09". */
  paidOn: string;
  method: string;
  /** The open invoice it pays; blank when there is none. */
  invoiceId: string;
  /** Optional; shown as the payment's description. */
  note: string;
};

export type AddPaymentResult = { ok: true } | { ok: false; error: string };

export type RemovePaymentResult = { ok: true } | { ok: false; error: string };

export type TotalPaidResult = { ok: true } | { ok: false; error: string };

export type PaymentsData = {
  kpis: KpiItem[];
  monthly: { label: string; value: number }[];
  payments: Payment[];
  /** Null until a payment processor is connected. */
  payout: { next: string; amount: number; account: string } | null;
  methods: { label: string; share: number; tone: Tone }[];
};

/** Every state money can be in on the Finance overview. */
export const transactionStatuses = ["Paid", "Pending", "Upcoming", "Overdue", "Draft", "Failed", "Refunded", "Void"] as const;
export type TransactionStatus = (typeof transactionStatuses)[number];

/**
 * One row of the Finance overview: a payment, or an invoice that has no
 * payment of its own yet (an invoice paid by a recorded payment shows once,
 * as that payment).
 */
export type Transaction = {
  id: string;
  kind: "Invoice" | "Payment";
  /** Invoice number, or the number of the invoice a payment settles. */
  reference: string;
  client: string;
  description: string;
  /** ISO date the row sorts by: paid on, or the invoice's due date. */
  date: string;
  dateLabel: string;
  /** "Due Dec 24, 2026", "Paid by card", … */
  detail: string;
  amount: number;
  status: TransactionStatus;
};

export type FinanceOverviewData = {
  kpis: KpiItem[];
  transactions: Transaction[];
  /** Totals by status, for the breakdown bar. */
  totals: { status: TransactionStatus; amount: number; count: number }[];
  /** Sent invoices not yet due, soonest first. */
  upcoming: Transaction[];
};
