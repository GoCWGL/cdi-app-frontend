import type { Metadata } from "next";
import { ProductsScreen } from "@/features/finance";

export const metadata: Metadata = { title: "Products & Packages" };

export default function ProductsPage() {
  return <ProductsScreen />;
}
