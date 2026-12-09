import { getIntegrations } from "@/features/administration/api/get-administration";

export type PaymentSetup = {
  /** True once Stripe is connected in Integrations; invoices can then be paid by card or ACH. */
  stripeConnected: boolean;
};

/**
 * The one place the invoice flow asks whether Stripe is set up. Today it reads
 * the Integrations catalog, where Stripe starts disconnected.
 * TODO(stripe): read the CRM Server's Stripe connection (e.g. GET /integrations/stripe)
 * when it exists; the New invoice popup and createInvoice follow this value.
 */
export async function getPaymentSetup(): Promise<PaymentSetup> {
  const { integrations } = await getIntegrations();
  return { stripeConnected: Boolean(integrations.find((i) => i.id === "stripe")?.connected) };
}
