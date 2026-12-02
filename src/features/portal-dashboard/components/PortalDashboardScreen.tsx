import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { BarChart } from "@/components/ui/BarChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Dot } from "@/components/ui/Dot";
import { KpiCard } from "@/components/ui/KpiCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { avatarTone } from "@/components/ui/tone";
import { portalRoutes } from "@/config/routes";
import { leadStatusTone } from "@/features/leads";
import { getClientAccount } from "@/features/clients";
import type { PortalScope } from "@/types/portal";
import { getPortalDashboard } from "../api/get-portal-dashboard";
import styles from "./PortalDashboardScreen.module.scss";

/** Client portal home. Static Server Component. */
export async function PortalDashboardScreen({ scope }: { scope: PortalScope }) {
  const [data, account] = await Promise.all([getPortalDashboard(scope.clientId), getClientAccount(scope.clientId)]);
  if (!account) notFound();
  const routes = { portal: portalRoutes(scope.basePath) };
  const maxMonth = Math.max(...data.monthlyLeads.map((m) => m.count));
  const maxSource = Math.max(...data.sources.map((s) => s.count));
  const sourceTotal = data.sources.reduce((sum, s) => sum + s.count, 0);

  return (
    <>
      <PageHeader
        eyebrow={data.dateLabel}
        title={`Welcome back, ${account.primaryContact.firstName}`}
        description={`Here’s what’s happening with your leads at ${account.businessName}.`}
        actions={
          <>
            <Button variant="glass" icon="download">
              Download report
            </Button>
            <Button href={routes.portal.leads} variant="primary" raised>
              View all leads
            </Button>
          </>
        }
      />

      <section aria-label="This month" className={styles.kpis}>
        {data.kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} {...kpi} size="lg" delayMs={120 + i * 80} />
        ))}
      </section>

      <section className={styles.row}>
        <Card lift className={`${styles.chartCard} u-rise u-delay-3`}>
          <CardHeader
            title="Leads by month"
            subtitle="All offices, last 6 months"
            aside={
              <div className={styles.total}>
                <span className={styles.totalValue}>{data.leadsSinceTotal}</span>
                <span className={styles.totalLabel}>{data.leadsSinceLabel}</span>
              </div>
            }
          />
          <BarChart
            max={maxMonth}
            showValues
            barWidth="wide"
            delayStepMs={80}
            ariaLabel={`Leads per month: ${data.monthlyLeads.map((m) => `${m.month} ${m.count}`).join(", ")}`}
            bars={data.monthlyLeads.map((m, i) => ({
              label: m.month,
              value: m.count,
              highlight: i === data.monthlyLeads.length - 1,
            }))}
          />
        </Card>

        <Card lift className={`${styles.sourcesCard} u-rise u-delay-3`}>
          <CardHeader title="Where leads come from" subtitle={`${data.sourcesMonth} · ${sourceTotal} leads`} />
          {data.sources.map((source, i) => (
            <div key={source.name} className={styles.source}>
              <div className={styles.sourceRow}>
                <span className={styles.sourceName}>{source.name}</span>
                <span className={styles.sourceCount}>
                  {source.count} <span className={styles.subtle}>· {Math.round((source.count / sourceTotal) * 100)}%</span>
                </span>
              </div>
              <ProgressBar
                value={(source.count / maxSource) * 100}
                delayMs={350 + i * 90}
                color={`color-mix(in srgb, var(--color-primary) ${100 - i * 16}%, white)`}
              />
            </div>
          ))}
        </Card>
      </section>

      <section className={styles.row}>
        <Card className={`${styles.latestCard} u-rise u-delay-4`}>
          <CardHeader title="Latest leads" action={{ label: "See all →", href: routes.portal.leads }} className={styles.cardHead} />
          <ul className={styles.list}>
            {data.recentLeads.map((lead, i) => (
              <li key={lead.id} className={`${styles.lead} u-slide`} style={{ animationDelay: `${450 + i * 80}ms` }}>
                <Avatar name={lead.name} tone={avatarTone(i)} size="lg" />
                <span className={styles.leadText}>
                  <span className={styles.leadName}>{lead.name}</span>
                  <span className={styles.subtle}>
                    {lead.office} office · {lead.source}
                  </span>
                </span>
                <span className={styles.subtle}>{lead.when}</span>
                <Badge tone={leadStatusTone[lead.status]}>{lead.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <div className={styles.side}>
          <Card lift className={`${styles.newsCard} u-rise u-delay-4`}>
            <CardHeader title="Announcements" action={{ label: "All →", href: routes.portal.announcements }} />
            {data.news.map((item) => (
              <Link key={item.id} href={routes.portal.announcements} className={styles.news}>
                <Dot tone={item.tone} className={styles.newsDot} />
                <span className={styles.newsText}>
                  <span className={styles.newsTitle}>{item.title}</span>
                  <span className={styles.subtle}>{item.meta}</span>
                </span>
              </Link>
            ))}
          </Card>

          <Card lift className={`${styles.membership} u-rise u-delay-5`}>
            <span aria-hidden="true" className={styles.orb} />
            <span className={styles.eyebrow}>Your membership</span>
            <span className={styles.planName}>{data.membership.plan}</span>
            <span className={styles.planNote}>{data.membership.note}</span>
            <div className={styles.usage}>
              <div className={styles.sourceRow}>
                <span className={styles.muted}>{data.membership.usageLabel}</span>
                <span className={styles.sourceCount}>
                  {data.membership.used} of {data.membership.allowance}
                </span>
              </div>
              <ProgressBar value={(data.membership.used / data.membership.allowance) * 100} delayMs={700} />
            </div>
            <Link href={routes.portal.memberships} className={styles.link}>
              Manage membership →
            </Link>
          </Card>
        </div>
      </section>
    </>
  );
}
