"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { scaleNumber, useCountUp } from "../hooks/useCountUp";
import type { Kpi, KpiRange } from "../types";
import styles from "./DashboardOverview.module.scss";

const rangeOptions = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Quarter" },
] as const;

type DashboardOverviewProps = {
  dateLabel: string;
  firstName: string;
  workspaceName: string;
  kpis: Record<KpiRange, Kpi[]>;
};

/** Greeting, date-range picker and KPI tiles that count up on change. */
export function DashboardOverview({ dateLabel, firstName, workspaceName, kpis }: DashboardOverviewProps) {
  const [range, setRange] = useState<KpiRange>("30d");
  const progress = useCountUp(range);

  return (
    <>
      <PageHeader
        size="lg"
        eyebrow={dateLabel}
        title={`Good morning, ${firstName}`}
        description={`Here’s how ${workspaceName} is doing. Widgets follow the modules enabled for this workspace.`}
        actions={<SegmentedControl ariaLabel="Date range" options={rangeOptions} value={range} onChange={setRange} />}
      />

      <section aria-label="Key metrics" className={styles.grid}>
        {kpis[range].map((kpi, i) => (
          <KpiCard key={kpi.label} {...kpi} value={scaleNumber(kpi.value, progress)} delayMs={120 + i * 70} />
        ))}
      </section>
    </>
  );
}
