"use client";

import { useState } from "react";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconTile } from "@/components/ui/IconTile";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import type { CampaignStatus, EmailCampaignsData } from "../types";
import styles from "./CampaignsWorkspace.module.scss";

type View = "all" | CampaignStatus;

const statusTone: Record<CampaignStatus, Tone> = { Sent: "success", Scheduled: "violet", Draft: "neutral", Sending: "info" };
const funnelColors = ["var(--tone-info-solid)", "var(--color-primary)", "var(--tone-violet-solid)", "var(--tone-success-solid)"];

const pct = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}%`);

export function CampaignsWorkspace({ campaigns, latest }: Pick<EmailCampaignsData, "campaigns" | "latest">) {
  const [view, setView] = useState<View>("all");
  const shown = campaigns.filter((c) => view === "all" || c.status === view);
  const count = (s: CampaignStatus) => campaigns.filter((c) => c.status === s).length;
  const top = latest.funnel[0]?.value ?? 1;

  return (
    <SplitLayout
      aside={
        <Card className="u-slide u-delay-3">
          <CardHeader title="Last newsletter" subtitle={latest.sentOn} />
          <p className={styles.latestName}>{latest.name}</p>
          <ul className={styles.funnel}>
            {latest.funnel.map((step, i) => (
              <li key={step.label} className={styles.funnelStep}>
                <span className={styles.funnelRow}>
                  <span className={styles.funnelLabel}>{step.label}</span>
                  <span className={styles.funnelValue}>
                    {step.value.toLocaleString("en-US")}
                    <span className={styles.funnelPct}>{((step.value / top) * 100).toFixed(1)}%</span>
                  </span>
                </span>
                <ProgressBar value={(step.value / top) * 100} color={funnelColors[i]} delayMs={350 + i * 90} />
              </li>
            ))}
          </ul>
        </Card>
      }
    >
      <UnderlineTabs
        ariaLabel="Campaign status"
        className="u-rise u-delay-2"
        value={view}
        onChange={setView}
        tabs={[
          { value: "all", label: "All", count: campaigns.length },
          { value: "Sent", label: "Sent", count: count("Sent") },
          { value: "Scheduled", label: "Scheduled", count: count("Scheduled") },
          { value: "Draft", label: "Drafts", count: count("Draft") },
        ]}
      />
      <Card padding="xs" className="u-rise u-delay-3">
        {shown.length === 0 ? (
          <EmptyState title="No campaigns" description="Nothing in this view yet." />
        ) : (
          <Table minWidth={720}>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th>Audience</th>
                <th>Date</th>
                <th>Opens</th>
                <th>Clicks</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className={styles.row}>
                  <td>
                    <span className={styles.campaign}>
                      <IconTile icon="mail" tone={statusTone[c.status]} size="sm" />
                      <span className={styles.stack}>
                        <span className={styles.strong}>{c.name}</span>
                        <span className={styles.sub}>“{c.subject}”</span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <Badge tone={statusTone[c.status]} size="sm">
                      {c.status}
                    </Badge>
                  </td>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.secondary}>{c.audience}</span>
                      <span className={styles.sub}>{c.recipients.toLocaleString("en-US")} contacts</span>
                    </span>
                  </td>
                  <td className={styles.muted}>{c.date}</td>
                  <td>
                    <span className={styles.rate}>
                      {pct(c.openRate)}
                      {c.openRate !== null && <ProgressBar value={c.openRate} size="sm" className={styles.rateBar} />}
                    </span>
                  </td>
                  <td>
                    <span className={styles.rate}>
                      {pct(c.clickRate)}
                      {c.clickRate !== null && <ProgressBar value={c.clickRate * 3} size="sm" color="var(--tone-violet-solid)" className={styles.rateBar} />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </SplitLayout>
  );
}
