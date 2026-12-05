"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { Product, ProductInput, ProductResult } from "../types";

// The CRM Server validates every field and enforces the package rules (a
// package clients are on stays an active Outreach package and can't be deleted).

function body(input: ProductInput, featured = false) {
  return {
    name: input?.name ?? "",
    kind: input?.kind ?? "",
    customKind: input?.customKind ?? "",
    description: input?.description ?? "",
    price: String(input?.price ?? "").replace(/[$,\s]/g, "") || "0",
    billing: input?.billing ?? "",
    includes: (typeof input?.includes === "string" ? input.includes : "")
      .split("\n")
      .map((line) => line.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean),
    status: input?.status ?? "",
    // The form doesn't edit this: an edit keeps the product's current value.
    featured,
  };
}

function refresh() {
  revalidatePath(routes.admin.products);
  // Plan names on client records come from packages.
  revalidatePath(routes.admin.clients);
  revalidatePath("/admin", "layout");
}

const id = (value: string) => encodeURIComponent(String(value));

/** Admin-only: creates a product or package. */
export async function addProduct(input: ProductInput): Promise<ProductResult> {
  if (!(await authorizeAdmin("products"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<Product>("/products", { method: "POST", body: body(input) }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, name: res.value.name };
}

/** Admin-only: edits a product. */
export async function updateProduct(productId: string, input: ProductInput): Promise<ProductResult> {
  if (!(await authorizeAdmin("products"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(productId)) return { ok: false, error: "That record wasn’t found." };
  const current = await runAction(() => serverApi<Product>(`/products/${id(productId)}`));
  if (!current.ok) return current;
  const res = await runAction(() =>
    serverApi<Product>(`/products/${id(productId)}`, { method: "PUT", body: body(input, Boolean(current.value.featured)) }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, name: res.value.name };
}

/** Admin-only: deletes a product. Not allowed while clients are on it. */
export async function deleteProduct(productId: string): Promise<ProductResult> {
  if (!(await authorizeAdmin("products"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(productId)) return { ok: false, error: "That record wasn’t found." };
  const current = await runAction(() => serverApi<Product>(`/products/${id(productId)}`));
  if (!current.ok) return current;
  const res = await runAction(() => serverApi(`/products/${id(productId)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, name: current.value.name };
}
