type AddressParts = { address?: string; city?: string; state?: string; country?: string };

/** "12 Main St, Portland, Oregon, United States", skipping blank parts; "" when there is no address. */
export function formatLeadAddress({ address, city, state, country }: AddressParts): string {
  return [address, city, state, country]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}
