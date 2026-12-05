import { notFound } from "next/navigation";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { toInvoice, type ApiInvoice } from "@/features/finance/api/get-finance";
import type { Product } from "@/features/finance/types";
import { serverGetIfAllowed } from "@/lib/api/server";
import { formatCurrency } from "@/utils/format/currency";
import type { MembershipsData } from "../types";

const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/**
 * A client's plan and billing history from the CRM Server: their package from
 * Products & Packages, their contract, and their sent invoices (drafts stay hidden).
 */
export async function getMemberships(clientId: string): Promise<MembershipsData> {
  const id = encodeURIComponent(clientId);
  const [account, billing, plans] = await Promise.all([
    getClientAccount(clientId),
    serverGetIfAllowed<{ invoices: ApiInvoice[] }>(`/clients/${id}/billing`),
    serverGetIfAllowed<Product[]>("/products/plans"),
  ]);
  if (!account) notFound();
  const plan = plans?.find((p) => p.id === account.planId);
  const contract = account.contract;

  return {
    billingEmail: account.supportEmail,
    currentPlan: {
      id: account.planId,
      name: account.plan || "No plan yet",
      summary: contract ? `Member since ${monthLabel(contract.startMonth)}` : "Contract not set yet",
    },
    facts: [
      { label: "Status", value: account.status },
      { label: "Contract start", value: contract ? monthLabel(contract.startMonth) : "—" },
      { label: "Contract length", value: contract ? `${contract.months} months` : "—" },
    ],
    usage: [],
    memberships:
      account.planId && account.plan
        ? [
            {
              id: account.planId,
              name: account.plan,
              sub: plan?.description ?? "",
              price: plan ? `${formatCurrency(plan.price)}${plan.billing ? ` ${plan.billing}` : ""}` : "",
              icon: plan?.icon ?? "layers",
              tone: plan?.tone ?? "primary",
              items: plan?.includes ?? [],
              renewal: contract ? `${contract.months}-month contract from ${monthLabel(contract.startMonth)}` : "",
            },
          ]
        : [],
    invoices: (billing?.invoices ?? [])
      .filter((i) => i.status !== "Draft")
      .map(toInvoice)
      .map((i) => ({
        number: i.number,
        date: i.issued,
        description: i.description,
        amount: formatCurrency(i.amount),
        status: i.status === "Paid" ? "Paid" : "Upcoming",
      })),
  };
}
