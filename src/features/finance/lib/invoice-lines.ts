import type { InvoiceLineInput, Product } from "../types";

// Pricing for the New invoice popup and the createInvoice action. Both use
// these, so the total the admin sees is the total that's billed; the action
// re-prices every line from the catalog and never trusts a price from the browser.

/** The CRM Server's limit on an invoice description. */
export const MAX_DESCRIPTION = 200;

export type PricedLine = {
  product: Product;
  quantity: number;
  /** unit price × quantity, in whole dollars as the catalog stores prices. */
  total: number;
};

/** Lines with their catalog price; null when a product is no longer offered. */
export function priceLines(lines: InvoiceLineInput[], catalog: Product[]): PricedLine[] | null {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product) return null;
    priced.push({ product, quantity: line.quantity, total: roundCents(product.price * line.quantity) });
  }
  return priced;
}

export const invoiceTotal = (lines: PricedLine[]) => roundCents(lines.reduce((sum, l) => sum + l.total, 0));

/** "Community Growth Pro + 2 × Lunch & Learn", cut to the CRM Server's limit. */
export function describeLines(lines: PricedLine[]): string {
  const text = lines.map((l) => (l.quantity > 1 ? `${l.quantity} × ${l.product.name}` : l.product.name)).join(" + ");
  return text.length > MAX_DESCRIPTION ? `${text.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…` : text;
}

const roundCents = (amount: number) => Math.round(amount * 100) / 100;

/** Dollars to the smallest currency unit, as Stripe takes amounts (USD: cents). */
export const toMinorUnits = (amount: number) => Math.round(amount * 100);

/**
 * Stripe-ready shape of each line: one Stripe invoice item per product.
 * Mirrors `stripe.invoiceItems.create({ customer, invoice, price_data, quantity })`
 * so the Stripe integration (CRM Server side, where the secret key lives) can
 * take these as they are. `metadata.product_id` ties a Stripe line back to the
 * product in Products & Packages; when products get a saved Stripe Price id,
 * send `price` instead of `price_data`.
 */
export function toStripeInvoiceItems(lines: PricedLine[], currency = "usd") {
  return lines.map((l) => ({
    quantity: l.quantity,
    description: l.product.name,
    price_data: { currency, product_name: l.product.name, unit_amount: toMinorUnits(l.product.price) },
    metadata: { product_id: l.product.id, kind: String(l.product.kind), billing: l.product.billing },
  }));
}
