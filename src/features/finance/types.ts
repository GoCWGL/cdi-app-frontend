import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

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

export type PaymentStatus = "Succeeded" | "Pending" | "Failed" | "Refunded";

export type Payment = {
  id: string;
  date: string;
  /** Client account id, used to total what each client has paid. */
  clientId: string;
  client: string;
  description: string;
  method: string;
  amount: number;
  status: PaymentStatus;
};

export type PaymentsData = {
  kpis: KpiItem[];
  monthly: { label: string; value: number }[];
  payments: Payment[];
  payout: { next: string; amount: number; account: string };
  methods: { label: string; share: number; tone: Tone }[];
};
