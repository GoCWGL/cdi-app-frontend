import { iconPaths } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import styles from "./PanelToggleIcon.module.scss";

/** Sidebar icon whose chevron flips when the panel is collapsed. */
export function PanelToggleIcon({ collapsed, size = 20 }: { collapsed: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPaths.panel} />
      <path d={iconPaths.panelChevron} className={cx(styles.chevron, collapsed && styles.flipped)} />
    </svg>
  );
}
