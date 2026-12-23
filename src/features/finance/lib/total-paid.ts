/** Most the CRM Server accepts for one payment. */
export const MAX_PAYMENT = 10_000_000;

const AMOUNT = /^\d+(\.\d{1,2})?$/;

const toCents = (amount: number) => Math.round(amount * 100);

/** A typed amount ("$12,500.50") in dollars, or null when it isn't one. */
export function parseAmount(value: string): number | null {
  const clean = value.replace(/[$,\s]/g, "");
  return AMOUNT.test(clean) ? Number(clean) : null;
}

/** What has to be recorded to bring `paid` up to `total`, to the cent. Negative when the total is lower. */
export const amountToAdd = (total: number, paid: number) => (toCents(total) - toCents(paid)) / 100;

/** With cents when there are any: "$1,250" or "$1,250.50". */
export const exactCurrency = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 });

/** Why a typed payment amount can't be saved, or null when it can. */
export function paymentError(amount: number | null): string | null {
  if (amount === null) return "Enter the amount received, like 2500 or 2500.50.";
  if (amount <= 0) return "Enter an amount greater than $0.";
  if (amount > MAX_PAYMENT) return `You can add up to ${exactCurrency(MAX_PAYMENT)} at a time.`;
  return null;
}

/** Why a typed total can't be saved, or null when it can. */
export function totalPaidError(total: number | null, paid: number): string | null {
  if (total === null) return "Enter the total as an amount, like 12500 or 12500.50.";
  const adding = amountToAdd(total, paid);
  if (adding < 0) return `The total can’t be lower than the ${exactCurrency(paid)} already recorded. To lower it, remove the wrong payment under Payments on the Overview tab.`;
  if (adding === 0) return `The total is already ${exactCurrency(paid)}.`;
  if (adding > MAX_PAYMENT) return `You can add up to ${exactCurrency(MAX_PAYMENT)} at a time.`;
  return null;
}
