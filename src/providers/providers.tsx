"use client";

import type { ReactNode } from "react";

/**
 * App-wide client providers. QueryClientProvider, theme and session
 * providers go here once those stack choices are confirmed.
 */
export function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
