/**
 * Formats a whole-unit amount as currency, e.g. formatCurrency(8500) => "$8,500".
 * TODO(currency): confirm the workspace currency (USD in the design, ₱ in the brief).
 */
export function formatCurrency(amount: number, currency = "USD", locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
