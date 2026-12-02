import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Card.module.scss";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** Inner padding: sm 18px, md 22px, lg 26px. */
  padding?: "none" | "xs" | "sm" | "md" | "lg";
  lift?: boolean;
  /** Entrance animation delay in ms (adds the rise animation). */
  delayMs?: number;
  children?: ReactNode;
};

/** Frosted-glass surface: the base of every panel in the app. */
export function Card({
  as: Tag = "div",
  padding = "md",
  lift = false,
  delayMs,
  className,
  style,
  children,
  ...rest
}: CardProps) {
  const animated: CSSProperties | undefined =
    delayMs === undefined ? style : { ...style, animationDelay: `${delayMs}ms` };
  return (
    <Tag
      className={cx(
        styles.card,
        styles[`pad-${padding}`],
        lift && "u-lift",
        delayMs !== undefined && "u-rise",
        className,
      )}
      style={animated}
      {...rest}
    >
      {children}
    </Tag>
  );
}
