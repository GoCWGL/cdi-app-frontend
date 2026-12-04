"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Tooltip.module.scss";

type TooltipProps = {
  /** Short label shown under the element on hover and keyboard focus. */
  label: string;
  children: ReactNode;
};

/** Keeps the bubble this far from the viewport's edges. */
const EDGE = 8;

type Position = { top: number; left: number; arrow: number };

/**
 * A small dark label under its child, shown on hover and on keyboard focus.
 * Drawn in a portal so a scrolling or clipped container (such as a table)
 * cannot cut it off. Visual only: the child keeps its own aria-label.
 */
export function Tooltip({ label, children }: TooltipProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);

  // Center under the anchor, then nudge back inside the viewport; the arrow stays on the anchor.
  useLayoutEffect(() => {
    if (!open || !anchorRef.current || !bubbleRef.current) return;
    const anchor = anchorRef.current.getBoundingClientRect();
    const width = bubbleRef.current.offsetWidth;
    const center = anchor.left + anchor.width / 2;
    const left = Math.min(Math.max(center - width / 2, EDGE), window.innerWidth - width - EDGE);
    setPosition({ top: anchor.bottom + 8, left, arrow: center - left });
  }, [open, label]);

  // A fixed bubble would drift away from its anchor on scroll or resize, so close it.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const show = () => setOpen(true);
  const hide = () => {
    setOpen(false);
    setPosition(null);
  };

  return (
    <span
      ref={anchorRef}
      className={styles.anchor}
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={(e) => e.target.matches(":focus-visible") && show()}
      onBlur={hide}
      onClick={hide}
    >
      {children}
      {open &&
        createPortal(
          <span
            ref={bubbleRef}
            aria-hidden="true"
            className={styles.bubble}
            data-ready={position ? "" : undefined}
            style={
              position
                ? ({ top: position.top, left: position.left, "--arrow-x": `${position.arrow}px` } as CSSProperties)
                : undefined
            }
          >
            {label}
          </span>,
          document.body,
        )}
    </span>
  );
}
