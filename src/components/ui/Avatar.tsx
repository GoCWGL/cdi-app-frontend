import { cx } from "@/utils/cx";
import { initials as toInitials } from "@/utils/format/text";
import { toneClass, type Tone } from "./tone";
import styles from "./Avatar.module.scss";

type AvatarProps = {
  name: string;
  /** Overrides the initials derived from name. */
  initials?: string;
  tone?: Tone;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
  online?: boolean;
  className?: string;
};

export function Avatar({ name, initials, tone = "indigo", size = "lg", online = false, className }: AvatarProps) {
  return (
    <span className={cx(styles.avatar, styles[size], toneClass(tone), className)} aria-hidden="true">
      {initials ?? toInitials(name)}
      {online && <span className={styles.status} />}
    </span>
  );
}
