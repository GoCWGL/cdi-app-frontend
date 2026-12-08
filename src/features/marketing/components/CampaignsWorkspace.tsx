"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { routes } from "@/config/routes";
import { deleteCampaign, duplicateCampaign } from "../actions/campaigns";
import type { Campaign, CampaignStatus, EmailCampaignsData } from "../types";
import { NewCampaignModal } from "./NewCampaignModal";
import { SenderSettingsModal } from "./SenderSettingsModal";
import styles from "./CampaignsWorkspace.module.scss";

type View = "all" | CampaignStatus;

export const statusTone: Record<CampaignStatus, Tone> = { Sent: "success", Scheduled: "violet", Draft: "neutral", Sending: "info" };
const funnelColors = ["var(--tone-info-solid)", "var(--tone-success-solid)", "var(--tone-danger-solid)"];

const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function dateOf(c: Campaign): { label: string; at: string | null } {
  if (c.status === "Sent") return { label: "Sent", at: c.sentAt };
  if (c.status === "Scheduled") return { label: "Sends", at: c.scheduledAt };
  if (c.status === "Sending") return { label: "Started", at: c.scheduledAt };
  return { label: "Edited", at: c.updatedAt };
}

/** The campaign list with sender settings, new-campaign, duplicate and delete. */
export function CampaignsWorkspace({ kpis, campaigns, latest, sender: initialSender }: EmailCampaignsData) {
  const router = useRouter();
  const [view, setView] = useState<View>("all");
  const [sender, setSender] = useState(initialSender);
  const [modal, setModal] = useState<"sender" | "new" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = campaigns.filter((c) => view === "all" || c.status === view);
  const count = (s: CampaignStatus) => campaigns.filter((c) => c.status === s).length;
  const top = latest.funnel[0]?.value || 1;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  // While a campaign is sending, keep its numbers moving.
  const sending = campaigns.some((c) => c.status === "Sending");
  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [sending, router]);

  const duplicate = (c: Campaign) =>
    startTransition(async () => {
      const res = await duplicateCampaign(c.id);
      if (!res.ok) return setToast(res.error);
      router.push(routes.admin.emailCampaign(res.campaign.id));
    });

  const remove = (c: Campaign) => {
    if (!window.confirm(`Delete “${c.name}”? ${c.status === "Sent" ? "Its delivery record goes too." : "This can’t be undone."}`)) return;
    startTransition(async () => {
      const res = await deleteCampaign(c.id);
      setToast(res.ok ? `“${c.name}” was deleted.` : res.error);
    });
  };

  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Campaigns", "Email Campaigns"]}
        title="Email Campaigns"
        description="Design newsletters, launches and announcements, then send them to your contacts now or on a schedule."
        actions={
          <>
            <Button variant="glass" icon="send" onClick={() => setModal("sender")}>
              Sender settings
            </Button>
            <Button variant="primary" icon="plus" raised onClick={() => setModal("new")}>
              New campaign
            </Button>
          </>
        }
      />
      <KpiGrid items={kpis} />
      <SplitLayout
        aside={
          <>
            <Card className="u-slide u-delay-3">
              <CardHeader title="Last campaign" subtitle={latest.sentOn} />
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
            <Card className="u-slide u-delay-4">
              <CardHeader title="Sending as" subtitle="Default for new campaigns" />
              <p className={styles.senderName}>{sender.fromName}</p>
              <p className={styles.sub}>{sender.fromEmail}</p>
              {sender.replyTo && <p className={styles.sub}>Replies to {sender.replyTo}</p>}
              <Button variant="glass" size="sm" icon="edit" className={styles.senderEdit} onClick={() => setModal("sender")}>
                Change
              </Button>
            </Card>
          </>
        }
      >
        <UnderlineTabs
          ariaLabel="Campaign status"
          className="u-rise u-delay-2"
          value={view}
          onChange={setView}
          tabs={[
            { value: "all", label: "All", count: campaigns.length },
            { value: "Sent", label: "Sent", count: count("Sent") + count("Sending") },
            { value: "Scheduled", label: "Scheduled", count: count("Scheduled") },
            { value: "Draft", label: "Drafts", count: count("Draft") },
          ]}
        />
        <Card padding="xs" className="u-rise u-delay-3">
          {shown.length === 0 ? (
            <EmptyState
              title={campaigns.length ? "No campaigns" : "No campaigns yet"}
              description={campaigns.length ? "Nothing in this view yet." : "Create your first campaign to design and send an email."}
            />
          ) : (
            <Table minWidth={760}>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Audience</th>
                  <th>Date</th>
                  <th>Delivered</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => {
                  const date = dateOf(c);
                  const tone = statusTone[c.status];
                  const attempted = c.sentCount + c.failedCount;
                  return (
                    <tr key={c.id} className={styles.row}>
                      <td>
                        <Link href={routes.admin.emailCampaign(c.id)} className={styles.campaign}>
                          <IconTile icon="mail" tone={tone} size="sm" />
                          <span className={styles.stack}>
                            <span className={styles.strong}>{c.name}</span>
                            <span className={styles.sub}>{c.subject ? `“${c.subject}”` : "No subject yet"}</span>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <Badge tone={tone} size="sm">
                          {c.status}
                        </Badge>
                      </td>
                      <td>
                        <span className={styles.stack}>
                          <span className={styles.secondary}>{c.audience}</span>
                          {c.status !== "Draft" && <span className={styles.sub}>{c.recipients.toLocaleString("en-US")} contacts</span>}
                        </span>
                      </td>
                      <td className={styles.muted}>
                        <span className={styles.stack}>
                          <span className={styles.sub}>{date.label}</span>
                          <span suppressHydrationWarning>{date.at ? when.format(new Date(date.at)) : "—"}</span>
                        </span>
                      </td>
                      <td>
                        {c.status === "Sent" || c.status === "Sending" ? (
                          <span className={styles.rate}>
                            {c.sentCount.toLocaleString("en-US")} / {c.recipients.toLocaleString("en-US")}
                            <ProgressBar value={c.recipients ? (c.sentCount / c.recipients) * 100 : 0} size="sm" className={styles.rateBar} />
                            {c.failedCount > 0 && <span className={styles.failed}>{c.failedCount} failed</span>}
                            {c.status === "Sending" && !attempted && <span className={styles.sub}>Starting…</span>}
                          </span>
                        ) : (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                      <td>
                        <span className={styles.actions}>
                          <Link href={routes.admin.emailCampaign(c.id)} aria-label={c.status === "Sent" ? `View ${c.name}` : `Edit ${c.name}`} title={c.status === "Sent" ? "View" : "Edit"}>
                            <Icon name={c.status === "Sent" || c.status === "Sending" ? "eye" : "edit"} size={15} strokeWidth={2} />
                          </Link>
                          <button type="button" onClick={() => duplicate(c)} disabled={pending} aria-label={`Duplicate ${c.name}`} title="Duplicate">
                            <Icon name="copy" size={15} strokeWidth={2} />
                          </button>
                          <button type="button" onClick={() => remove(c)} disabled={pending || c.status === "Sending"} aria-label={`Delete ${c.name}`} title="Delete">
                            <Icon name="trash" size={15} strokeWidth={2} />
                          </button>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      </SplitLayout>
      {modal === "sender" && <SenderSettingsModal open sender={sender} onClose={() => setModal(null)} onSaved={(s) => (setSender(s), setToast("Sender settings saved."))} />}
      {modal === "new" && <NewCampaignModal open onClose={() => setModal(null)} />}
      {toast && (
        <p className={styles.toast} role="status">
          {toast}
        </p>
      )}
    </>
  );
}
