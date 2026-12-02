import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/utils/cx";
import type { PackagePlan } from "../types";
import styles from "./PlanCard.module.scss";

export function PlanCard({ plan, contactEmail }: { plan: PackagePlan; contactEmail: string }) {
  return (
    <Card as="article" padding="none" className={cx(styles.card, plan.featured && styles.featured)}>
      <div className={styles.head}>
        <h2 className={styles.name}>{plan.name}</h2>
        {plan.featured && (
          <Badge tone="primary" variant="solid" className={styles.flag}>
            Most capable
          </Badge>
        )}
      </div>
      <span className={styles.tagline}>{plan.tagline}</span>
      <div className={styles.price}>
        <span className={styles.from}>Starting at</span>
        <span className={styles.amount}>{plan.startingPrice}</span>
      </div>
      <p className={styles.description}>{plan.description}</p>
      <Button href={`mailto:${contactEmail}`} variant={plan.featured ? "primary" : "outline"} size="xl" block>
        {plan.cta}
      </Button>
      <div className={styles.bestFor}>
        <span className={styles.eyebrow}>Best for</span>
        <span className={styles.bestForText}>{plan.bestFor}</span>
      </div>
      <ul className={styles.features}>
        {plan.features.map((feature) => (
          <li key={feature} className={styles.feature}>
            <Icon name="check" size={18} strokeWidth={2.4} className={styles.check} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
