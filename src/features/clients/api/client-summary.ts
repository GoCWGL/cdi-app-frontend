import type { Invoice, Payment } from "@/features/finance/types";
import { toInvoice, toPayment, type ApiInvoice, type ApiPayment } from "@/features/finance/api/get-finance";
import { serverGetIfAllowed } from "@/lib/api/server";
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

type ApiBillingSummary = Omit<ClientSummary, "term" | "invoices" | "payments"> & { invoices: ApiInvoice[]; payments: ApiPayment[] };

const noBilling: ApiBillingSummary = { invoices: [], payments: [], paid: 0, pending: 0, outstanding: 0, overdue: 0 };

/** Billing and contract figures for one client's profile. Billing is empty for an admin without billing. */
export async function getClientSummary(account: ClientAccount): Promise<ClientSummary> {
  const [billing, now] = await Promise.all([
    serverGetIfAllowed<ApiBillingSummary>(`/clients/${encodeURIComponent(account.id)}/billing`).then((b) => b ?? noBilling),
    today(),
  ]);
  return {
    ...billing,
    invoices: billing.invoices.map(toInvoice),
    payments: billing.payments.map(toPayment),
    term: account.contract && contractStatus(account.contract, now),
  };
}
