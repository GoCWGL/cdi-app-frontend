import { getInvoices, getPayments } from "@/features/finance/api/get-finance";
import type { Invoice, Payment } from "@/features/finance/types";
import { today } from "@/lib/time/today";
import { contractStatus, type ContractStatus } from "../lib/contract";
import type { ClientAccount } from "../types";

export type ClientSummary = {
  payments: Payment[];
  invoices: Invoice[];
  paid: number;
  pending: number;
  /** Sent and overdue invoices. */
  outstanding: number;
  overdue: number;
  term: ContractStatus | null;
};

/** Billing and contract figures for one client's profile. */
export async function getClientSummary(account: ClientAccount): Promise<ClientSummary> {
  const [{ payments: all }, { invoices: allInvoices }, now] = await Promise.all([getPayments(), getInvoices(), today()]);
  // TODO(api): invoices carry only the client's name until the CRM Server
  // returns a client id; some use the shorter business name.
  const names = [account.businessName, account.displayName].map((n) => n.toLowerCase());
  const invoices = allInvoices.filter((i) => {
    const name = i.client.toLowerCase();
    return names.some((n) => n.startsWith(name) || name.startsWith(n));
  });
  const payments = all.filter((p) => p.clientId === account.id);
  const sum = (items: { amount: number }[]) => items.reduce((total, item) => total + item.amount, 0);
  return {
    payments,
    invoices,
    paid: sum(payments.filter((p) => p.status === "Succeeded")),
    pending: sum(payments.filter((p) => p.status === "Pending")),
    outstanding: sum(invoices.filter((i) => i.status === "Sent" || i.status === "Overdue")),
    overdue: invoices.filter((i) => i.status === "Overdue").length,
    term: account.contract && contractStatus(account.contract, now),
  };
}
