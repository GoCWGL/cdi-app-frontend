import type { Metadata } from "next";
import { ProductsScreen } from "@/features/finance";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Products & Packages" };

export default async function ProductsPage() {
  await requireSession("admin");
  return <ProductsScreen />;
}
