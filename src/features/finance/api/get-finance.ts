import type { Tone } from "@/components/ui/tone";
import { serverGet, serverGetIfAllowed } from "@/lib/api/server";
import { today } from "@/lib/time/today";
import { formatCurrency } from "@/utils/format/currency";
import type { FinanceOverviewData, Invoice, InvoicesData, Payment, PaymentsData, Product, ProductsData, Transaction, TransactionStatus } from "../types";
import { transactionStatuses } from "../types";

/** As the CRM Server sends them: ISO dates ("2026-12-01") and the client's id. */
export type ApiInvoice = Omit<Invoice, "issued" | "due"> & { clientId: string; issued: string; due: string };
export type ApiPayment = Omit<Payment, "date"> & { date: string; invoiceId: string | null };

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const toInvoice = (i: ApiInvoice): Invoice & { clientId: string } => ({ ...i, issued: dayLabel(i.issued), due: dayLabel(i.due) });
export const toPayment = (p: ApiPayment): Payment => ({ ...p, date: dayLabel(p.date) });

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const sum = (items: { amount: number }[]) => items.reduce((total, item) => total + item.amount, 0);
const monthKey = (iso: string) => iso.slice(0, 7);

export async function getProducts(): Promise<ProductsData> {
  const products = await serverGet<Product[]>("/products");
  // Any active product, whatever its type, is a plan a client can be on.
  const plans = products.filter((p) => p.status === "Active");
  const monthly = products.filter((p) => p.billing === "per month").reduce((t, p) => t + p.price * p.activeClients, 0);
  const onPlans = plans.reduce((t, p) => t + p.activeClients, 0);
  const addOns = products.filter((p) => p.kind === "Add-on" && p.status === "Active");
  return {
    products,
    kpis: [
      { label: "Active packages", value: String(plans.length), delta: plural(onPlans, "client"), sub: "on a package", icon: "tag", tone: "primary" },
      { label: "Monthly recurring", value: formatCurrency(monthly), delta: "per month", sub: "from monthly products", icon: "refresh", tone: "success" },
      { label: "Avg. per practice", value: formatCurrency(onPlans ? monthly / onPlans : 0), delta: "per month", sub: "across clients on a package", icon: "dollar", tone: "info" },
      { label: "Active add-ons", value: String(addOns.length), delta: plural(addOns.reduce((t, p) => t + p.activeClients, 0), "client"), sub: "using add-ons", icon: "layers", tone: "violet" },
    ],
  };
}

/** Active products of any type: the plans a client can be on. */
export async function getPackages(): Promise<Product[]> {
  return serverGet<Product[]>("/products/plans");
}

export async function getInvoices(): Promise<InvoicesData> {
  const [raw, now] = await Promise.all([serverGet<ApiInvoice[]>("/invoices"), today()]);
  const open = raw.filter((i) => i.status === "Sent" || i.status === "Overdue");
  const overdue = raw.filter((i) => i.status === "Overdue");
  const thisMonth = monthKey(now.toISOString());
  const payments = await serverGet<ApiPayment[]>("/payments");
  const paidThisMonth = payments.filter((p) => p.status === "Succeeded" && monthKey(p.date) === thisMonth);
  return {
    invoices: raw.map(toInvoice),
    kpis: [
      { label: "Outstanding", value: formatCurrency(sum(open)), delta: plural(open.length, "invoice"), sub: "awaiting payment", icon: "receipt", tone: "warning" },
      { label: "Overdue", value: formatCurrency(sum(overdue)), delta: plural(overdue.length, "invoice"), sub: "past due", icon: "alert", tone: "danger" },
      { label: "Paid this month", value: formatCurrency(sum(paidThisMonth)), delta: plural(paidThisMonth.length, "payment"), sub: "received", icon: "checkCircle", tone: "success" },
      { label: "Drafts", value: String(raw.filter((i) => i.status === "Draft").length), delta: "not sent", sub: "invoices", icon: "clock", tone: "info" },
    ],
  };
}

const methodTones: Tone[] = ["teal", "primary", "violet", "amber", "info"];

export async function getPayments(): Promise<PaymentsData> {
  const [raw, now] = await Promise.all([serverGet<ApiPayment[]>("/payments"), today()]);
  const succeeded = raw.filter((p) => p.status === "Succeeded");
  const failed = raw.filter((p) => p.status === "Failed");
  const refunded = raw.filter((p) => p.status === "Refunded");
  const thisMonth = monthKey(now.toISOString());
  const attempts = succeeded.length + failed.length;

  // The last six months, oldest first.
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    const key = monthKey(d.toISOString());
    return {
      label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      value: sum(succeeded.filter((p) => monthKey(p.date) === key)),
    };
  });

  const byMethod = new Map<string, number>();
  for (const p of succeeded) byMethod.set(p.method || "Other", (byMethod.get(p.method || "Other") ?? 0) + p.amount);
  const total = sum(succeeded);
  const methods = [...byMethod.entries()]
    .sort(([, a], [, b]) => b - a)
    .slice(0, methodTones.length)
    .map(([label, amount], i) => ({ label, share: total ? Math.round((amount / total) * 100) : 0, tone: methodTones[i] }));

  return {
    payments: raw.map(toPayment),
    monthly,
    methods,
    payout: null,
    kpis: [
      { label: "Collected", value: formatCurrency(sum(succeeded.filter((p) => monthKey(p.date) === thisMonth))), delta: "this month", sub: "succeeded payments", icon: "dollar", tone: "success" },
      { label: "Successful payments", value: String(succeeded.length), delta: attempts ? `${Math.round((succeeded.length / attempts) * 100)}%` : "—", sub: "of attempts", icon: "checkCircle", tone: "info" },
      { label: "Failed", value: String(failed.length), delta: formatCurrency(sum(failed)), sub: "to follow up", icon: "alert", tone: "danger" },
      { label: "Refunds", value: formatCurrency(sum(refunded)), delta: String(refunded.length), sub: "refunded payments", icon: "refresh", tone: "neutral" },
    ],
  };
}

export type ClientPaid = { paid: number; pending: number };

/**
 * Per client id: succeeded payments (paid) and pending ones. Failed and
 * refunded count as neither. Empty for an admin without billing.
 */
export async function getPaidByClient(): Promise<Map<string, ClientPaid>> {
  const payments = (await serverGetIfAllowed<ApiPayment[]>("/payments")) ?? [];
  const totals = new Map<string, ClientPaid>();
  for (const p of payments) {
    const t = totals.get(p.clientId) ?? { paid: 0, pending: 0 };
    if (p.status === "Succeeded") t.paid += p.amount;
    if (p.status === "Pending") t.pending += p.amount;
    totals.set(p.clientId, t);
  }
  return totals;
}

const paymentStatus: Record<Payment["status"], TransactionStatus> = { Succeeded: "Paid", Pending: "Pending", Failed: "Failed", Refunded: "Refunded" };
// The CRM Server sends "Sent" only for invoices not yet due ("Overdue" once past due).
const invoiceStatus: Record<string, TransactionStatus> = { Draft: "Draft", Sent: "Upcoming", Overdue: "Overdue", Paid: "Paid", Void: "Void" };

/**
 * Invoices and payments as one list: paid, pending, upcoming, overdue and the
 * rest. A paid invoice with a succeeded payment shows once, as the payment.
 */
export async function getFinanceOverview(): Promise<FinanceOverviewData> {
  const [invoices, payments, now] = await Promise.all([serverGet<ApiInvoice[]>("/invoices"), serverGet<ApiPayment[]>("/payments"), today()]);
  const numbers = new Map(invoices.map((i) => [i.id, i.number]));
  const settled = new Set(payments.filter((p) => p.status === "Succeeded" && p.invoiceId).map((p) => p.invoiceId));

  const fromPayments: Transaction[] = payments.map((p) => ({
    id: p.id,
    kind: "Payment",
    reference: (p.invoiceId && numbers.get(p.invoiceId)) || "Payment",
    client: p.client,
    description: p.description,
    date: p.date,
    dateLabel: dayLabel(p.date),
    detail: p.method ? `${p.status === "Refunded" ? "Refunded" : "Paid"} by ${p.method.toLowerCase()}` : "Payment",
    amount: p.amount,
    status: paymentStatus[p.status] ?? "Pending",
  }));
  const fromInvoices: Transaction[] = invoices
    .filter((i) => !(i.status === "Paid" && settled.has(i.id)))
    .map((i) => {
      const status = invoiceStatus[i.status] ?? "Draft";
      return {
        id: i.id,
        kind: "Invoice",
        reference: i.number,
        client: i.client,
        description: i.description,
        date: i.due,
        dateLabel: dayLabel(i.due),
        detail: status === "Draft" ? "Not sent yet" : `Issued ${dayLabel(i.issued)}`,
        amount: i.amount,
        status,
      };
    });

  const transactions = [...fromPayments, ...fromInvoices].sort((a, b) => b.date.localeCompare(a.date));
  const totals = transactionStatuses.map((status) => {
    const rows = transactions.filter((t) => t.status === status);
    return { status, amount: sum(rows), count: rows.length };
  });
  const total = (s: TransactionStatus) => totals.find((t) => t.status === s)!;
  const upcoming = transactions.filter((t) => t.status === "Upcoming").sort((a, b) => a.date.localeCompare(b.date));
  const thisMonth = monthKey(now.toISOString());
  const paidThisMonth = transactions.filter((t) => t.status === "Paid" && monthKey(t.date) === thisMonth);
  const nextDue = upcoming[0];

  return {
    transactions,
    totals,
    upcoming,
    kpis: [
      { label: "Paid", value: formatCurrency(total("Paid").amount), delta: formatCurrency(sum(paidThisMonth)), sub: "this month", icon: "checkCircle", tone: "success" },
      { label: "Pending", value: formatCurrency(total("Pending").amount), delta: plural(total("Pending").count, "payment"), sub: "processing", icon: "clock", tone: "warning" },
      { label: "Upcoming", value: formatCurrency(total("Upcoming").amount), delta: plural(total("Upcoming").count, "invoice"), sub: nextDue ? `next due ${nextDue.dateLabel}` : "nothing due", icon: "calendar", tone: "info" },
      { label: "Overdue", value: formatCurrency(total("Overdue").amount), delta: plural(total("Overdue").count, "invoice"), sub: "past due", icon: "alert", tone: "danger" },
    ],
  };
}
