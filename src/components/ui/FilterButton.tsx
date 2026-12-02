import { Icon } from "./Icon";
import styles from "./FilterButton.module.scss";

/** Glass dropdown trigger used in list toolbars. Menus are not wired up yet. */
export function FilterButton({ label }: { label: string }) {
  return (
    <button type="button" className={styles.button} aria-haspopup="menu">
      {label}
      <Icon name="chevronDown" size={14} strokeWidth={2} />
    </button>
  );
}
