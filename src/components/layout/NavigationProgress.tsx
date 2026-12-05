"use client";

import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import cdiFavicon from "@/assets/brand/cdi-favicon.png";
import styles from "./NavigationProgress.module.scss";

const START_EVENT = "app:navigation-start";
/** Give up on a navigation that never lands (cancelled, failed) after this long. */
const MAX_PENDING_MS = 60_000;
/** Hide the reload overlay if the page is still here this long after it showed (a download, a cancelled unload). */
const MAX_RELOAD_MS = 30_000;

/**
 * Shows the top progress bar for a navigation started in code, e.g. before
 * `router.push()`. Clicks on links are picked up on their own.
 */
export function startNavigationProgress() {
  window.dispatchEvent(new Event(START_EVENT));
}

/** A left click on a link this page handles itself (not a new tab, download, mailto…), or null. */
function internalLinkTarget(event: MouseEvent): URL | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const anchor = (event.target as Element | null)?.closest?.("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return null;
  const url = new URL(anchor.href, location.href);
  if (url.origin !== location.origin) return null;
  return url;
}

/** Clicked a mailto:, tel: or download link: some browsers fire beforeunload for these without leaving. */
function isNonPageLink(event: MouseEvent): boolean {
  const anchor = (event.target as Element | null)?.closest?.("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return false;
  return anchor.hasAttribute("download") || !/^https?:$/.test(new URL(anchor.href, location.href).protocol);
}

/**
 * Immediate loading feedback, before the server has answered:
 * - a progress bar along the top while moving to another page, and
 * - a full-screen loading screen while the page reloads or a full page load starts.
 *
 * The loading.tsx skeletons only show once the server responds; in development
 * a page's first visit waits for it to compile, so without this the screen
 * looks frozen. Mounted once in the root layout.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const url = search ? `${pathname}?${search}` : pathname;
  // The URL a navigation started from: loading while it is still showing, done once it changed.
  const [startedFrom, setStartedFrom] = useState<string | null>(null);
  const [reloading, setReloading] = useState(false);
  const currentUrl = useRef(url);
  const pendingTimer = useRef<number | undefined>(undefined);
  const status = startedFrom === null ? "idle" : startedFrom === url ? "loading" : "done";

  useEffect(() => {
    currentUrl.current = url;
  }, [url]);

  // Start: link clicks (capture phase, before next/link handles them) and startNavigationProgress().
  useEffect(() => {
    let lastNonPageClick = 0;
    let reloadTimer: number | undefined;

    const start = () => {
      setStartedFrom(currentUrl.current);
      window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(() => setStartedFrom(null), MAX_PENDING_MS);
    };
    const onClick = (event: MouseEvent) => {
      if (isNonPageLink(event)) lastNonPageClick = Date.now();
      const url = internalLinkTarget(event);
      // Same page (or only the #hash changes): nothing will load.
      if (url && url.pathname + url.search !== location.pathname + location.search) start();
    };
    const onBeforeUnload = () => {
      if (Date.now() - lastNonPageClick < 1000) return;
      setReloading(true);
      window.clearTimeout(reloadTimer);
      reloadTimer = window.setTimeout(() => setReloading(false), MAX_RELOAD_MS);
    };
    // Back/forward cache restores this page as it was left: with the overlay up.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setReloading(false);
        setStartedFrom(null);
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener(START_EVENT, start);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(START_EVENT, start);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pageshow", onPageShow);
      window.clearTimeout(reloadTimer);
      window.clearTimeout(pendingTimer.current);
    };
  }, []);

  // Finished (the new URL committed): let the bar fill and fade, then reset.
  useEffect(() => {
    if (status !== "done") return;
    window.clearTimeout(pendingTimer.current);
    const timer = window.setTimeout(() => setStartedFrom(null), 400);
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`${styles.bar} ${status === "loading" ? styles.barLoading : ""} ${status === "done" ? styles.barDone : ""}`}
      />
      {reloading && (
        <div className={styles.overlay} role="status" aria-live="polite">
          <span className={styles.logo}>
            <Image src={cdiFavicon} alt="" width={40} height={40} priority />
          </span>
          <span className={styles.spinner} aria-hidden="true" />
          <span className={styles.label}>Loading…</span>
        </div>
      )}
    </>
  );
}
