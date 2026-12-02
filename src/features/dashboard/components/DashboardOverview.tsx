"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { scaleNumber, useCountUp } from "../hooks/useCountUp";
import type { Kpi } from "../types";
import styles from "./DashboardOverview.module.scss";

type DashboardOverviewProps = {
  dateLabel: string;
  firstName: string;
  workspaceName: string;
  kpis: Kpi[];
};

/** Greeting and live KPI tiles (computed from the other pages) that count up on load. */
export function DashboardOverview({ dateLabel, firstName, workspaceName, kpis }: DashboardOverviewProps) {
  const progress = useCountUp("kpis");

  return (
    <>
      <PageHeader
        size="lg"
        eyebrow={dateLabel}
        title={`Good morning, ${firstName}`}
        description={`Here’s how ${workspaceName} is doing today. These figures match the Clients, Finance and Contacts pages.`}
      />

      <section aria-label="Key metrics" className={styles.grid}>
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} {...kpi} value={scaleNumber(kpi.value, progress)} delayMs={120 + i * 70} />
        ))}
      </section>
    </>
  );
}
