"use server";

import { revalidatePath } from "next/cache";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { ApiInvoice } from "../api/get-finance";
import { describeLines, invoiceTotal, MAX_DESCRIPTION, priceLines } from "../lib/invoice-lines";
import { getPaymentSetup } from "../lib/payment-setup";
import type { InvoiceResult, NewInvoiceInput, Product } from "../types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isIsoDate = (value: unknown): value is string => typeof value === "string" && ISO_DATE.test(value) && !Number.isNaN(Date.parse(value));

/**
 * Admin-only: creates an invoice for one product or package from the catalog,
 * as a draft or sent. Prices come from the catalog, never from the browser.
 */
export async function createInvoice(input: NewInvoiceInput): Promise<InvoiceResult> {
  if (!(await authorizeAdmin("billing"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(input?.clientId)) return { ok: false, error: "Choose the practice to bill." };
  if (!isIsoDate(input.issued) || !isIsoDate(input.due)) return { ok: false, error: "Enter valid issue and due dates." };
  if (input.due < input.issued) return { ok: false, error: "The due date can’t be before the issue date." };

  // One product per invoice.
  if (!isSafeId(input.productId)) return { ok: false, error: "Choose the product or package to bill for." };
  const lines = [{ productId: input.productId, quantity: 1 }];

  const catalog = await runAction(() => serverApi<Product[]>("/products/plans"));
  if (!catalog.ok) return catalog;
  const priced = priceLines(lines, catalog.value);
  if (!priced) return { ok: false, error: "That product is no longer active. Choose another one." };
  const amount = invoiceTotal(priced);
  if (amount <= 0) return { ok: false, error: "The invoice total must be more than $0." };

  const description = String(input.description ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_DESCRIPTION) || describeLines(priced);

  if (input.collection === "stripe") {
    const payments = await getPaymentSetup();
    if (!payments.stripeConnected) return { ok: false, error: "Stripe isn’t connected yet. Connect it in Integrations, or record the payment manually." };
    // TODO(stripe): once the CRM Server has its Stripe endpoint, send the lines
    // with the invoice so it can create the Stripe invoice and email the
    // hosted payment link, e.g. body.lineItems = toStripeInvoiceItems(priced)
    // and body.collection = "stripe". Until then this branch is unreachable,
    // because getPaymentSetup() reports Stripe as not connected.
  }

  const res = await runAction(() =>
    serverApi<ApiInvoice>("/invoices", {
      method: "POST",
      body: { clientId: input.clientId, description, issued: input.issued, due: input.due, amount, send: Boolean(input.send) },
    }),
  );
  if (!res.ok) return res;

  // Invoices show on Finance, the client's profile and the client's own portal.
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
  return { ok: true, number: res.value.number, sent: res.value.status !== "Draft" };
}
