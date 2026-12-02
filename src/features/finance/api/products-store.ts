// Server-only: never import this from a Client Component.
import type { Product } from "../types";
import { mockProducts } from "./mock-data";

// TODO(api): TEMPORARY in-memory product catalog, seeded from the sample
// products, so admins can add, edit and delete until the CRM Server has a
// products endpoint. It lives in this server process only: changes are lost
// on restart and not shared between instances.

const globalStore = globalThis as typeof globalThis & { __products?: Product[] };
const store: Product[] = (globalStore.__products ??= mockProducts.products.map((p) => ({ ...p, includes: [...p.includes] })));

export function listProducts(): Product[] {
  return store;
}

export function findProduct(id: string): Product | undefined {
  return store.find((p) => p.id === id);
}

export function insertProduct(product: Product): void {
  store.push(product);
}

export function replaceProduct(product: Product): void {
  const i = store.findIndex((p) => p.id === product.id);
  if (i !== -1) store[i] = product;
}

export function removeProduct(id: string): void {
  const i = store.findIndex((p) => p.id === id);
  if (i !== -1) store.splice(i, 1);
}
