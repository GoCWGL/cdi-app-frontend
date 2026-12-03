"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { scaleNumber, useCountUp } from "../hooks/useCountUp";
import type { Kpi } from "../types";
import styles from "./DashboardOverview.module.scss";

type DashboardOverviewProps = {
  dateLabel: string;
  firstName: string;
  workspaceName: string;
  kpis: Kpi[];
};

/** Greeting and one strip of live KPIs (computed from the other pages) that count up on load. */
export function DashboardOverview({ dateLabel, firstName, workspaceName, kpis }: DashboardOverviewProps) {
  const progress = useCountUp("kpis");

  return (
    <>
      <PageHeader
        eyebrow={dateLabel}
        title={`Good morning, ${firstName}`}
        description={`Here’s how ${workspaceName} is doing today. These figures match the Clients, Finance and Contacts pages.`}
        className={styles.header}
      />

      <KpiStrip items={kpis} formatValue={(value) => scaleNumber(value, progress)} />
    </>
  );
}
