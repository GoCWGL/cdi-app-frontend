import { cx } from "@/utils/cx";
import { toneClass, type Tone } from "./tone";
import styles from "./Dot.module.scss";

type DotProps = {
  tone: Tone;
  size?: "sm" | "md";
  /** Soft halo ring around the dot. */
  halo?: boolean;
  className?: string;
};

/** Small status / category dot colored by a tone's solid color. */
export function Dot({ tone, size = "sm", halo = false, className }: DotProps) {
  return <span aria-hidden="true" className={cx(styles.dot, styles[size], halo && styles.halo, toneClass(tone), className)} />;
}
