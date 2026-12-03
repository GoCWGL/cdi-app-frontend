"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CLIENTS_TAG } from "@/features/clients/api/get-clients";
import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { getClients } from "@/features/clients/api/get-clients";
import { requireSession } from "@/lib/auth/session";
import { findProduct, insertProduct, listProducts, removeProduct, replaceProduct } from "../api/products-store";
import {
  CUSTOM_KIND,
  productBillings,
  productKinds,
  productStatuses,
  type Product,
  type ProductInput,
  type ProductResult,
} from "../types";

const PLAN_KIND = "Outreach package";

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().replace(/[ \t]+/g, " ").slice(0, max) : "");

/** Each kind gets the same icon and color as the sample products of that kind. */
const look: Record<string, { icon: IconName; tone: Tone }> = {
  [PLAN_KIND]: { icon: "users", tone: "primary" },
  "Add-on": { icon: "link", tone: "info" },
  Event: { icon: "calendar", tone: "amber" },
  "Marketing assets": { icon: "file", tone: "teal" },
};
const customLook = { icon: "tag", tone: "indigo" } as const;

type Fields = Pick<Product, "name" | "kind" | "description" | "price" | "billing" | "includes" | "status">;

/** Validates the form on the server. `selfId` is the product being edited, if any. */
function parse(input: ProductInput, selfId?: string): { ok: true; fields: Fields } | { ok: false; error: string } {
  const products = listProducts();
  const name = clean(input?.name, 80);
  const description = clean(input?.description, 300);
  const billing = productBillings.find((b) => b === input?.billing);
  const status = productStatuses.find((s) => s === input?.status);
  const price = Number(clean(input?.price, 20).replace(/[$,]/g, ""));
  const includes = (typeof input?.includes === "string" ? input.includes : "")
    .split("\n")
    .map((line) => clean(line.replace(/^[-•*]\s*/, ""), 80))
    .filter(Boolean)
    .slice(0, 12);

  if (!name) return { ok: false, error: "Enter a product name." };

  const custom = input?.kind === CUSTOM_KIND;
  const typed = custom ? clean(input?.customKind, 40) : "";
  if (custom && !typed) return { ok: false, error: "Enter a name for the custom type." };
  // Reuse an existing type's spelling when the typed one matches it.
  const known = [...productKinds, ...products.map((p) => p.kind)];
  const kind = custom ? (known.find((k) => k.toLowerCase() === typed.toLowerCase()) ?? typed) : known.find((k) => k === input?.kind);
  if (!kind) return { ok: false, error: "Choose a type." };
  if (!billing) return { ok: false, error: "Choose how it’s billed." };
  if (!status) return { ok: false, error: "Choose a status." };
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) return { ok: false, error: "Enter a price greater than $0." };

  if (products.some((p) => p.id !== selfId && p.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, error: `A product named “${name}” already exists.` };
  }

  return { ok: true, fields: { name, kind, description, price: Math.round(price * 100) / 100, billing, includes, status } };
}

/** Clients whose plan is this product. */
async function clientsOn(productId: string) {
  return (await getClients()).filter((c) => c.planId === productId).length;
}

const practices = (n: number) => `${n} client${n === 1 ? " is" : "s are"}`;

function refresh() {
  // Plan names on client records come from packages.
  updateTag(CLIENTS_TAG);
  revalidatePath(routes.admin.products);
  // Active outreach packages are the plans offered on the Clients page.
  revalidatePath(routes.admin.clients);
}

/** Admin-only: creates a product or package. */
export async function addProduct(input: ProductInput): Promise<ProductResult> {
  await requireSession("admin");
  const res = parse(input);
  if (!res.ok) return res;

  insertProduct({
    id: `prod-${Date.now().toString(36)}`,
    activeClients: 0,
    ...res.fields,
    ...(look[res.fields.kind] ?? customLook),
  });
  refresh();
  return { ok: true, name: res.fields.name };
}

/** Admin-only: edits a product. A package clients are on must stay an active package. */
export async function updateProduct(id: string, input: ProductInput): Promise<ProductResult> {
  await requireSession("admin");
  const current = typeof id === "string" ? findProduct(id) : undefined;
  if (!current) return { ok: false, error: "That product no longer exists." };

  const res = parse(input, current.id);
  if (!res.ok) return res;

  const stillPlan = res.fields.kind === PLAN_KIND && res.fields.status === "Active";
  const onPlan = await clientsOn(current.id);
  if (onPlan > 0 && !stillPlan) {
    return { ok: false, error: `${practices(onPlan)} on this package, so it must stay an active Outreach package. Move them to another plan first.` };
  }

  const kindLook = res.fields.kind === current.kind ? { icon: current.icon, tone: current.tone } : (look[res.fields.kind] ?? customLook);
  replaceProduct({ ...current, ...res.fields, ...kindLook });
  refresh();
  return { ok: true, name: res.fields.name };
}

/** Admin-only: deletes a product. Not allowed while clients are on it. */
export async function deleteProduct(id: string): Promise<ProductResult> {
  await requireSession("admin");
  const current = typeof id === "string" ? findProduct(id) : undefined;
  if (!current) return { ok: false, error: "That product no longer exists." };

  const onPlan = await clientsOn(current.id);
  if (onPlan > 0) return { ok: false, error: `${practices(onPlan)} on this package. Move them to another plan before deleting it.` };

  removeProduct(current.id);
  refresh();
  return { ok: true, name: current.name };
}
