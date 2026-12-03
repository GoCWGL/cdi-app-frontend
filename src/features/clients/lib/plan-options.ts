import type { Product } from "@/features/finance/types";
import { formatCurrency } from "@/utils/format/currency";

/** Package choices for the client popup: "Community Growth · $2,800 monthly". */
export const planOptions = (packages: Product[]) =>
  packages.map((p) => ({ value: p.id, label: `${p.name} · ${formatCurrency(p.price)} ${p.billing}` }));
