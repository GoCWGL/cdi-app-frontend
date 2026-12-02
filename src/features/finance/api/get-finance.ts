import type { InvoicesData, PaymentsData, Product, ProductsData } from "../types";
import { listProducts } from "./products-store";
import { mockInvoices, mockPayments, mockProducts } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/products", "/invoices", "/payments").

export async function getProducts(): Promise<ProductsData> {
  return { ...mockProducts, products: [...listProducts()] };
}

/** Active outreach packages: the plans a client can be on. */
export async function getPackages(): Promise<Product[]> {
  const { products } = await getProducts();
  return products.filter((p) => p.kind === "Outreach package" && p.status === "Active");
}

export async function getInvoices(): Promise<InvoicesData> {
  return mockInvoices;
}

export async function getPayments(): Promise<PaymentsData> {
  return mockPayments;
}

export type ClientPaid = { paid: number; pending: number };

/** Per client id: succeeded payments (paid) and pending ones. Failed and refunded count as neither. */
export async function getPaidByClient(): Promise<Map<string, ClientPaid>> {
  const { payments } = await getPayments();
  const totals = new Map<string, ClientPaid>();
  for (const p of payments) {
    const t = totals.get(p.clientId) ?? { paid: 0, pending: 0 };
    if (p.status === "Succeeded") t.paid += p.amount;
    if (p.status === "Pending") t.pending += p.amount;
    totals.set(p.clientId, t);
  }
  return totals;
}
