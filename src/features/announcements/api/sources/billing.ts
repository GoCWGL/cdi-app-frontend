import { getClientAccount } from "@/features/clients/api/get-clients";
import { getInvoices, getPayments } from "@/features/finance/api/get-finance";
import { formatCurrency } from "@/utils/format/currency";
import type { DatedAnnouncement } from "../../types";
import { FROM, shortDate } from "./shared";

/** "Nov 28" (Finance's sample dates have no year) → an ISO time in `year`. */
function dayToIso(day: string, year: number): string | null {
  const d = new Date(`${day} ${year} 17:00 UTC`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Billing updates from Finance → Invoices for this client: an invoice sent,
 * one overdue, and a payment received. Drafts aren't announced. Unpaid ones
 * start unread.
 */
export async function billingAnnouncements(clientId: string, year: number): Promise<DatedAnnouncement[]> {
  const account = await getClientAccount(clientId);
  if (!account) return [];
  const [{ invoices }, { payments }] = await Promise.all([getInvoices(), getPayments()]);
  // TODO(api): invoices will carry a clientId; the sample ones only have the business name.
  const name = account.businessName.toLowerCase();
  const mine = invoices.filter((inv) => inv.status !== "Draft" && (name.startsWith(inv.client.toLowerCase()) || inv.client.toLowerCase().startsWith(name)));

  return mine.flatMap((inv): DatedAnnouncement[] => {
    const amount = formatCurrency(inv.amount);
    const base = { category: "Billing" as const, cta: "View billing", link: { route: "memberships" as const }, pinned: false, from: FROM };

    if (inv.status === "Paid") {
      const payment = payments.find((p) => p.clientId === clientId && p.description.includes(inv.number) && p.status === "Succeeded");
      const at = dayToIso(payment?.date ?? inv.due, year);
      if (!at) return [];
      return [{ at, announcement: { ...base, id: `billing-${inv.id}-paid`, title: `Payment received for ${inv.number}`, body: `Thank you! We received ${amount} for ${inv.description}${payment ? ` by ${payment.method}` : ""}.`, date: shortDate(at), unread: false } }];
    }

    if (inv.status === "Overdue") {
      const at = dayToIso(inv.due, year);
      if (!at) return [];
      return [{ at, announcement: { ...base, id: `billing-${inv.id}-overdue`, title: `Invoice ${inv.number} is overdue`, body: `${amount} for ${inv.description} was due ${inv.due}. Please pay it or update your payment method to keep your campaigns running.`, date: shortDate(at), unread: true } }];
    }

    const at = dayToIso(inv.issued, year);
    if (!at) return [];
    return [{ at, announcement: { ...base, id: `billing-${inv.id}-sent`, title: `New invoice ${inv.number}: ${amount}`, body: `Your invoice for ${inv.description} is ready. It’s due ${inv.due}.`, date: shortDate(at), unread: true } }];
  });
}
