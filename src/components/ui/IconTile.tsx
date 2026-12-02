import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import { toneClass, type Tone } from "./tone";
import styles from "./IconTile.module.scss";

type IconTileProps = {
  icon: IconName;
  tone: Tone;
  size?: "sm" | "md" | "lg";
  /** solid: filled tone with white glyph. soft: tinted background. */
  variant?: "soft" | "solid";
  className?: string;
};

const glyph = { sm: 15, md: 18, lg: 22 } as const;

/** Rounded square holding a tone-colored icon; used for list and card leads. */
export function IconTile({ icon, tone, size = "md", variant = "soft", className }: IconTileProps) {
  return (
    <span aria-hidden="true" className={cx(styles.tile, styles[size], styles[variant], toneClass(tone), className)}>
      <Icon name={icon} size={glyph[size]} strokeWidth={2} />
    </span>
  );
}
