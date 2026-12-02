import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export type ProductKind = "Outreach package" | "Add-on" | "Event" | "Marketing assets";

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
  status: "Active" | "Draft";
};

export type ProductsData = { kpis: KpiItem[]; products: Product[] };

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
