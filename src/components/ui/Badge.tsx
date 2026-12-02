import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import { toneClass, type Tone } from "./tone";
import styles from "./Badge.module.scss";

type BadgeProps = {
  tone?: Tone;
  /** pill: rounded status chip. tag: squarer, neutral label. solid: filled tone. */
  variant?: "pill" | "tag" | "solid";
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
};

export function Badge({ tone = "neutral", variant = "pill", size = "md", className, children }: BadgeProps) {
  return (
    <span className={cx(styles.badge, styles[variant], styles[size], toneClass(tone), className)}>
      {children}
    </span>
  );
}
