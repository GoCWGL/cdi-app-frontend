"use client";

import { useEffect, useState } from "react";

const DURATION_MS = 1200;

/**
 * Animates 0 → 1 (ease-out cubic) whenever `key` changes.
 * Jumps straight to 1 for users who prefer reduced motion.
 */
export function useCountUp(key: string): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setProgress(1));
      return () => cancelAnimationFrame(id);
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return progress;
}

/** Scales the number inside a label like "$48,250" or "18.4%" by `progress`. */
export function scaleNumber(label: string, progress: number): string {
  const match = /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(label);
  if (!match) return label;
  const [, prefix, digits, suffix] = match;
  const value = parseFloat(digits.replace(/,/g, ""));
  const decimals = (digits.split(".")[1] ?? "").length;
  const scaled = (value * progress).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return prefix + scaled + suffix;
}
