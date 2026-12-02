import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import styles from "./Button.module.scss";

type Variant = "primary" | "glass" | "outline" | "dashed" | "dark" | "violet" | "danger";
type Size = "sm" | "md" | "lg" | "xl";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** Adds the colored drop shadow used on primary page actions. */
  raised?: boolean;
  block?: boolean;
  className?: string;
  children?: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof CommonProps> & { href?: undefined };
type ButtonAsLink = CommonProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof CommonProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const {
    variant = "outline",
    size = "lg",
    icon,
    raised = false,
    block = false,
    className,
    children,
    ...rest
  } = props;

  const classes = cx(
    styles.button,
    styles[variant],
    styles[size],
    raised && styles.raised,
    block && styles.block,
    "u-press",
    className,
  );
  const content = (
    <>
      {icon && <Icon name={icon} size={16} strokeWidth={2.2} />}
      {children}
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest as ButtonAsLink;
    if (href.startsWith("/")) {
      return (
        <Link href={href} className={classes} {...anchorProps}>
          {content}
        </Link>
      );
    }
    return (
      <a href={href} className={classes} {...anchorProps}>
        {content}
      </a>
    );
  }

  const { type = "button", ...buttonProps } = rest as ButtonAsButton;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
