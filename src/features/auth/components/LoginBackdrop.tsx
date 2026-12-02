"use client";

import { useEffect, useRef } from "react";
import styles from "./LoginBackdrop.module.scss";

const EMBERS = 24;

/** Moving background behind the whole login page: drifting glows, a dot grid, rising embers and a cursor spotlight. */
export function LoginBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  // Cursor spotlight. Skipped for reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`);
        el.style.setProperty("--my", `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={styles.backdrop}>
      <span className={`${styles.glow} ${styles.glowFlame}`} />
      <span className={`${styles.glow} ${styles.glowSky}`} />
      <span className={`${styles.glow} ${styles.glowAmber}`} />
      <span className={`${styles.glow} ${styles.glowFlameRight}`} />
      <span className={styles.spotlight} />
      <span className={styles.grid} />
      <div className={styles.embers}>
        {Array.from({ length: EMBERS }, (_, i) => (
          <span key={i} className={styles.ember} />
        ))}
      </div>
    </div>
  );
}
