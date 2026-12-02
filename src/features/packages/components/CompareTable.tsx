import { Card } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { cx } from "@/utils/cx";
import type { CapabilityRow } from "../types";
import styles from "./CompareTable.module.scss";

function cellClass(value: string, isPremium: boolean): string {
  if (value.startsWith("Not") || value.startsWith("Separately")) return styles.muted;
  if (isPremium && value !== "Included") return styles.highlight;
  return styles.plain;
}

export function CompareTable({ rows }: { rows: CapabilityRow[] }) {
  return (
    <Card padding="none" className={styles.card}>
      <Table minWidth={640} className={styles.table}>
        <thead>
          <tr>
            <th>Capability</th>
            <th className={styles.plan}>Growth</th>
            <th className={cx(styles.plan, styles.premium)}>Premium</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.capability}>
              <td className={styles.capability}>{row.capability}</td>
              <td>
                <span className={cellClass(row.growth, false)}>{row.growth}</span>
              </td>
              <td>
                <span className={cellClass(row.premium, true)}>{row.premium}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Card>
  );
}
