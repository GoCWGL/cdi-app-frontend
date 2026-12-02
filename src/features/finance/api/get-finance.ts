import type { InvoicesData, PaymentsData, ProductsData } from "../types";
import { mockInvoices, mockPayments, mockProducts } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/products", "/invoices", "/payments").

export async function getProducts(): Promise<ProductsData> {
  return mockProducts;
}

export async function getInvoices(): Promise<InvoicesData> {
  return mockInvoices;
}

export async function getPayments(): Promise<PaymentsData> {
  return mockPayments;
}
