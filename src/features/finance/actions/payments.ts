"use server";

import { revalidatePath } from "next/cache";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import { amountToAdd, parseAmount, paymentError, totalPaidError } from "../lib/total-paid";
import { paymentMethods, type AddPaymentInput, type AddPaymentResult, type RemovePaymentResult, type TotalPaidInput, type TotalPaidResult } from "../types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Payments show on Finance, the dashboard, Clients and the client's profile. */
function refreshPayments() {
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}

/**
 * Admin-only: brings a client's total paid up to the typed amount, no invoice
 * needed. The difference is recorded as a succeeded payment, so the profile,
 * Clients, Dashboard and Finance totals keep agreeing.
 */
export async function setTotalPaid(input: TotalPaidInput): Promise<TotalPaidResult> {
  if (!(await authorizeAdmin("billing"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(input?.clientId)) return { ok: false, error: "That client wasn’t found." };
  const paidOn = String(input.paidOn ?? "");
  if (!ISO_DATE.test(paidOn) || Number.isNaN(Date.parse(paidOn))) return { ok: false, error: "Enter a valid date received." };
  const method = paymentMethods.find((m) => m === input.method);
  if (!method) return { ok: false, error: "Choose how it was paid." };

  // The current total comes from the CRM Server, never from the browser.
  const billing = await runAction(() => serverApi<{ paid: number }>(`/clients/${encodeURIComponent(input.clientId)}/billing`));
  if (!billing.ok) return billing;
  const { paid } = billing.value;
  if (amountToAdd(paid, Number(input.previous)) !== 0) {
    return { ok: false, error: "This client’s total changed since you opened the page. Reload it and try again." };
  }
  const total = parseAmount(String(input.total ?? ""));
  const error = totalPaidError(total, paid);
  if (total === null || error) return { ok: false, error: error ?? "Enter the total received." };

  const res = await runAction(() =>
    serverApi("/payments", {
      method: "POST",
      body: {
        clientId: input.clientId,
        paidOn,
        description: String(input.note ?? "").trim().slice(0, 200) || "Payment received",
        method,
        amount: amountToAdd(total, paid),
        status: "Succeeded",
      },
    }),
  );
  if (!res.ok) return res;

  refreshPayments();
  return { ok: true };
}

/**
 * Admin-only: records one payment received from a client. Against an invoice,
 * the CRM Server checks it is this client's and marks it paid once covered.
 */
export async function addPayment(input: AddPaymentInput): Promise<AddPaymentResult> {
  if (!(await authorizeAdmin("billing"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(input?.clientId)) return { ok: false, error: "That client wasn’t found." };
  const invoiceId = input.invoiceId || null;
  if (invoiceId && !isSafeId(invoiceId)) return { ok: false, error: "That invoice wasn’t found." };
  const paidOn = String(input.paidOn ?? "");
  if (!ISO_DATE.test(paidOn) || Number.isNaN(Date.parse(paidOn))) return { ok: false, error: "Enter a valid date received." };
  const method = paymentMethods.find((m) => m === input.method);
  if (!method) return { ok: false, error: "Choose how it was paid." };
  const amount = parseAmount(String(input.amount ?? ""));
  const error = paymentError(amount);
  if (error) return { ok: false, error };

  const res = await runAction(() =>
    serverApi("/payments", {
      method: "POST",
      body: {
        clientId: input.clientId,
        invoiceId,
        paidOn,
        // Blank with an invoice: the CRM Server writes "Payment for INV-…".
        description: String(input.note ?? "").trim().slice(0, 200) || (invoiceId ? "" : "Payment received"),
        method,
        amount,
        status: "Succeeded",
      },
    }),
  );
  if (!res.ok) return res;
  refreshPayments();
  return { ok: true };
}

/** Admin-only: permanently removes a payment recorded by mistake. The CRM Server refuses one that pays an invoice. */
export async function removePayment(paymentId: string): Promise<RemovePaymentResult> {
  if (!(await authorizeAdmin("billing"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(paymentId)) return { ok: false, error: "That payment wasn’t found." };
  const res = await runAction(() => serverApi(`/payments/${encodeURIComponent(paymentId)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refreshPayments();
  return { ok: true };
}
