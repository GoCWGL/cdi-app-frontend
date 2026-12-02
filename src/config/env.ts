// Typed access to environment variables. Read env vars through here, never
// through process.env directly, so missing values fail loudly in one place.

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const env = {
  /** Base URL of the Champion Dentists & Doctors CRM Server. Public: shipped to the browser. */
  apiBaseUrl: optional(process.env.NEXT_PUBLIC_API_BASE_URL),
  isProduction: process.env.NODE_ENV === "production",
} as const;

export function requireApiBaseUrl(): string {
  if (!env.apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local.");
  }
  return env.apiBaseUrl;
}
