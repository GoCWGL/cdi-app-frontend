import { cx } from "@/utils/cx";
import styles from "./Switch.module.scss";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(styles.switch, checked && styles.on)}
    >
      <span aria-hidden="true" className={styles.knob} />
    </button>
  );
}
