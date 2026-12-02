"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const INTERVAL_MS = 60_000;

/**
 * Re-fetches the Leads page so leads an admin adds or imports show up without a reload:
 * when the tab comes back into view, and every minute while it is visible.
 * Filters, the selected month and scroll position are kept.
 * TODO(api): swap for a push (SSE/WebSocket) from the CRM Server if it offers one.
 */
export function LeadsAutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = window.setInterval(refresh, INTERVAL_MS);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router]);

  return null;
}
