import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { getProducts } from "../api/get-finance";
import styles from "./ProductsScreen.module.scss";

/** The outreach packages, events and add-ons Champion sells to practices. */
export async function ProductsScreen() {
  const data = await getProducts();
  return (
    <>
      <PageHeader
        breadcrumb={["Finance", "Products & Packages"]}
        title="Products & Packages"
        description="Monthly outreach packages, event fees and marketing add-ons. Pick from these when you create an invoice."
        actions={
          <Button variant="primary" icon="plus" raised>
            New product
          </Button>
        }
      />
      <KpiGrid items={data.kpis} />
      <div className={styles.grid}>
        {data.products.map((p, i) => (
          <Card as="article" key={p.id} lift delayMs={260 + i * 70} className={cx(styles.product, p.featured && styles.featured)}>
            <div className={styles.head}>
              <IconTile icon={p.icon} tone={p.tone} size="lg" variant={p.featured ? "solid" : "soft"} />
              <div className={styles.badges}>
                {p.featured && (
                  <Badge tone="primary" size="sm">
                    Most popular
                  </Badge>
                )}
                <Badge variant="tag" size="sm">
                  {p.kind}
                </Badge>
              </div>
            </div>
            <div className={styles.titles}>
              <h2 className={styles.name}>{p.name}</h2>
              <p className={styles.description}>{p.description}</p>
            </div>
            <p className={styles.price}>
              {formatCurrency(p.price)}
              <span className={styles.billing}>{p.billing}</span>
            </p>
            <ul className={styles.includes}>
              {p.includes.map((item) => (
                <li key={item}>
                  <Icon name="check" size={14} strokeWidth={2.6} />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.foot}>
              <span className={styles.clients}>
                {p.status === "Draft" ? (
                  <Badge size="sm">Draft</Badge>
                ) : (
                  <>
                    <strong>{p.activeClients}</strong> practice{p.activeClients === 1 ? "" : "s"}
                  </>
                )}
              </span>
              <Button size="sm" icon="edit">
                Edit
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
