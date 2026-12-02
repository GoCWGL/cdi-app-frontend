import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { dealTypeTone } from "../deal-type-tone";
import type { Deal } from "../types";
import styles from "./DealCard.module.scss";

type DealCardProps = {
  deal: Deal;
  selected: boolean;
  onSelect: () => void;
  delayMs: number;
};

export function DealCard({ deal, selected, onSelect, delayMs }: DealCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(styles.card, selected && styles.selected, "u-lift u-rise")}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span className={styles.name}>{deal.name}</span>
      <span className={styles.contact}>{deal.contact}</span>
      <span className={styles.value}>{formatCurrency(deal.value)}</span>
      <span className={styles.meta}>
        <Badge tone={dealTypeTone[deal.type]} size="sm">
          {deal.type}
        </Badge>
        <span className={styles.close}>
          {deal.closeDate}
          <Avatar name={deal.owner.name} initials={deal.owner.initials} tone={deal.owner.tone} size="xs" />
        </span>
      </span>
    </button>
  );
}
