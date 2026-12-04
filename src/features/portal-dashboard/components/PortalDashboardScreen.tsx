import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Icon } from "@/components/ui/Icon";
import { avatarTone, toneClass, type Tone } from "@/components/ui/tone";
import { portalRoutes } from "@/config/routes";
import { leadStatusTone } from "@/features/leads";
import { getClientAccount } from "@/features/clients";
import type { PortalScope } from "@/types/portal";
import { cx } from "@/utils/cx";
import { getPortalDashboard } from "../api/get-portal-dashboard";
import type { PortalNews } from "../types";
import styles from "./PortalDashboardScreen.module.scss";

function deltaTone(delta: string): Tone {
  if (delta.startsWith("+")) return "success";
  if (delta.startsWith("-")) return "danger";
  return "neutral";
}

/** A tidy axis for the bar chart: 2–5 gridline intervals on round numbers. */
function niceAxis(value: number): { max: number; ticks: number[] } {
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  const step = steps.find((s) => Math.ceil(value / s) <= 5) ?? Math.ceil(value / 5);
  const intervals = Math.max(2, Math.ceil(value / step));
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => (intervals - i) * step);
  return { max: intervals * step, ticks };
}

const newsIcon = (item: PortalNews) =>
  item.meta.startsWith("Report") ? "file" : item.meta.startsWith("Campaign") ? "megaphoneSmall" : "zap";

/** Client portal home. Static Server Component. */
export async function PortalDashboardScreen({ scope }: { scope: PortalScope }) {
  const [data, account] = await Promise.all([getPortalDashboard(scope.clientId), getClientAccount(scope.clientId)]);
  if (!account) notFound();
  const routes = { portal: portalRoutes(scope.basePath) };

  const months = data.monthlyLeads;
  const { max: chartMax, ticks } = niceAxis(Math.max(1, ...months.map((m) => m.count)));
  const average = Math.round(data.leadsSinceTotal / Math.max(1, months.length));
  const best = months.reduce((a, b) => (b.count > a.count ? b : a), months[0]);

  const sourceTotal = data.sources.reduce((sum, s) => sum + s.count, 0);
  const maxSource = Math.max(...data.sources.map((s) => s.count));
  const headline = data.kpis[0];
  const planUsage = data.membership.usage;
  const usage = planUsage?.allowance ? Math.min(100, (planUsage.used / planUsage.allowance) * 100) : 0;

  return (
    <div className={styles.page}>
      {/* ---- Hero ---------------------------------------------------- */}
      <section className={cx(styles.hero, "u-rise")} aria-labelledby="dash-title">
        <span aria-hidden="true" className={styles.heroGlow} />
        <div className={styles.heroText}>
          <span className={styles.heroEyebrow}>
            <span className={styles.liveDot} aria-hidden="true" />
            {data.dateLabel} · {account.businessName}
          </span>
          <h1 id="dash-title" className={styles.heroTitle}>
            Welcome back, {account.primaryContact.firstName}
          </h1>
          {headline && (
            <p className={styles.heroSummary}>
              You received <strong>{headline.value} new leads</strong> this month
              {headline.delta.startsWith("+") ? (
                <>
                  , <span className={styles.heroUp}>{headline.delta}</span> {headline.sub}.
                </>
              ) : (
                "."
              )}
            </p>
          )}
        </div>
        <div className={styles.heroActions}>
          <Button variant="glass" icon="download" className={styles.heroGhost}>
            Download report
          </Button>
          <Button href={routes.portal.leads} variant="primary" raised>
            View all leads
          </Button>
        </div>
      </section>

      {/* ---- KPIs ---------------------------------------------------- */}
      <Card as="section" padding="none" aria-label="This month" className={cx(styles.kpis, "u-rise u-delay-1")}>
        {data.kpis.map((kpi) => {
          const tone = deltaTone(kpi.delta);
          return (
            <div key={kpi.label} className={styles.kpi}>
              <div className={styles.kpiTop}>
                <span className={cx(styles.kpiIcon, toneClass(kpi.tone))} aria-hidden="true">
                  <Icon name={kpi.icon} size={16} strokeWidth={2} />
                </span>
                <span className={styles.kpiLabel}>{kpi.label}</span>
              </div>
              <span className={styles.kpiValue}>{kpi.value}</span>
              <div className={styles.kpiFoot}>
                <span className={cx(styles.delta, toneClass(tone))}>
                  {tone === "success" && <Icon name="trendUp" size={12} strokeWidth={2.4} />}
                  {kpi.delta}
                </span>
                <span className={styles.subtle}>{kpi.sub}</span>
              </div>
            </div>
          );
        })}
      </Card>

      {/* ---- Charts -------------------------------------------------- */}
      <section className={styles.grid}>
        <Card className={cx(styles.chartCard, "u-rise u-delay-2")}>
          <CardHeader title="Leads by month" subtitle="All offices · last 6 months" />

          <dl className={styles.stats}>
            <div>
              <dt>Total</dt>
              <dd>{data.leadsSinceTotal}</dd>
            </div>
            <div>
              <dt>Monthly average</dt>
              <dd>{average}</dd>
            </div>
            <div>
              <dt>Best month</dt>
              <dd>
                {best.month} <span className={styles.subtle}>· {best.count}</span>
              </dd>
            </div>
          </dl>

          <div className={styles.chart}>
            <div className={styles.yAxis} aria-hidden="true">
              {ticks.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div
              className={styles.plot}
              style={{ "--rows": ticks.length - 1 } as CSSProperties}
              role="img"
              aria-label={`Leads per month: ${months.map((m) => `${m.month} ${m.count}`).join(", ")}`}
            >
              {months.map((m, i) => {
                const current = i === months.length - 1;
                return (
                  <div key={m.month} className={styles.col} aria-hidden="true">
                    <div className={styles.barArea}>
                      <span
                        className={cx(styles.bar, current && styles.barCurrent)}
                        style={{ "--h": `${(m.count / chartMax) * 100}%`, animationDelay: `${200 + i * 70}ms` } as CSSProperties}
                      >
                        <span className={cx(styles.tip, current && styles.tipShown)}>
                          {m.count}
                          {!current && <span className={styles.tipLabel}> leads</span>}
                        </span>
                      </span>
                    </div>
                    <span className={cx(styles.xLabel, current && styles.xLabelCurrent)}>{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card className={cx(styles.sourcesCard, "u-rise u-delay-2")}>
          <CardHeader title="Lead sources" subtitle={`${data.sourcesMonth} · ${sourceTotal} leads`} />
          <ol className={styles.sources}>
            {data.sources.map((source, i) => {
              const share = Math.round((source.count / sourceTotal) * 100);
              return (
                <li key={source.name} className={styles.source}>
                  <div className={styles.sourceRow}>
                    <span className={styles.rank}>{i + 1}</span>
                    <span className={styles.sourceName}>{source.name}</span>
                    <span className={styles.sourceCount}>{source.count}</span>
                    <span className={styles.share}>{share}%</span>
                  </div>
                  <span className={styles.track} aria-hidden="true">
                    <span
                      className={styles.fill}
                      style={{ "--w": `${(source.count / maxSource) * 100}%`, animationDelay: `${300 + i * 80}ms` } as CSSProperties}
                    />
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>

      {/* ---- Activity ------------------------------------------------ */}
      <section className={styles.grid}>
        <Card padding="none" className={cx(styles.latestCard, "u-rise u-delay-3")}>
          <CardHeader
            title="Latest leads"
            subtitle="Newest enquiries across your offices"
            action={{ label: "View all", href: routes.portal.leads }}
            className={styles.tableHead}
          />
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Lead</th>
                  <th scope="col" className={styles.hideSm}>
                    Source
                  </th>
                  <th scope="col" className={styles.hideSm}>
                    Received
                  </th>
                  <th scope="col" className={styles.right}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.recentLeads.map((lead, i) => (
                  <tr key={lead.id} className={styles.row} style={{ animationDelay: `${380 + i * 60}ms` }}>
                    <td>
                      <span className={styles.person}>
                        <Avatar name={lead.name} tone={avatarTone(i)} size="md" />
                        <span className={styles.personText}>
                          <span className={styles.leadName}>{lead.name}</span>
                          <span className={styles.subtle}>
                            {lead.office} office<span className={styles.showSm}> · {lead.when}</span>
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className={cx(styles.muted, styles.hideSm)}>{lead.source}</td>
                    <td className={cx(styles.subtle, styles.hideSm)}>{lead.when}</td>
                    <td className={styles.right}>
                      <Badge tone={leadStatusTone[lead.status]}>{lead.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className={styles.side}>
          <Card className={cx(styles.membership, "u-rise u-delay-3")}>
            <span aria-hidden="true" className={styles.memberGlow} />
            <div className={styles.memberTop}>
              <span className={styles.memberEyebrow}>Your membership</span>
              <span className={styles.activePill}>
                <span className={styles.liveDot} aria-hidden="true" />
                Active
              </span>
            </div>
            <span className={styles.planName}>{data.membership.plan}</span>
            <span className={styles.planNote}>{data.membership.note}</span>
            {planUsage && planUsage.allowance > 0 && (
              <div className={styles.usage}>
                <div className={styles.usageRow}>
                  <span>{planUsage.label}</span>
                  <strong>
                    {planUsage.used} / {planUsage.allowance}
                  </strong>
                </div>
                <span className={styles.usageTrack} aria-hidden="true">
                  <span className={styles.usageFill} style={{ "--w": `${usage}%` } as CSSProperties} />
                </span>
              </div>
            )}
            <Link href={routes.portal.memberships} className={styles.memberLink}>
              Manage membership
              <Icon name="arrowRight" size={14} strokeWidth={2.2} />
            </Link>
          </Card>

          <Card className={cx(styles.newsCard, "u-rise u-delay-4")}>
            <CardHeader title="Announcements" action={{ label: "View all", href: routes.portal.announcements }} />
            <ul className={styles.newsList}>
              {data.news.map((item) => (
                <li key={item.id}>
                  <Link href={routes.portal.announcements} className={styles.news}>
                    <span className={cx(styles.newsIcon, toneClass(item.tone))} aria-hidden="true">
                      <Icon name={newsIcon(item)} size={15} strokeWidth={2} />
                    </span>
                    <span className={styles.newsText}>
                      <span className={styles.newsTitle}>{item.title}</span>
                      <span className={styles.subtle}>{item.meta}</span>
                    </span>
                    <Icon name="chevronRight" size={16} className={styles.newsChevron} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>
    </div>
  );
}
