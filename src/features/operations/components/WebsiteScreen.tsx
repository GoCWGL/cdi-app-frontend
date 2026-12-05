import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { BarChart } from "@/components/ui/BarChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { getWebsite } from "../api/get-operations";
import type { PageKind } from "../types";
import styles from "./WebsiteScreen.module.scss";

const kindTone: Record<PageKind, Tone> = { Website: "info", "Landing page": "violet", "Sales page": "primary" };

/** The workspace's website, landing and sales pages with traffic and SEO health. */
export async function WebsiteScreen() {
  const data = await getWebsite();
  const peak = Math.max(...data.visits.map((v) => v.value));
  const seoDone = data.seo.filter((s) => s.ok).length;

  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Website", "Pages & Website"]}
        title="Pages & Website"
        description="Your website, landing pages and course sales pages. Forms on every page feed straight into the CRM."
        actions={
          <>
            <Button variant="glass" icon="eye">
              Preview site
            </Button>
            <Button variant="primary" icon="plus" raised>
              New page
            </Button>
          </>
        }
      />

      <Card className={`${styles.site} u-rise u-delay-2`}>
        <div className={styles.browser} aria-hidden="true">
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.url}>
            <Icon name="lock" size={11} strokeWidth={2.4} /> {data.domain}
          </span>
        </div>
        <div className={styles.siteInfo}>
          <IconTile icon="globe" tone="primary" size="lg" variant="solid" />
          <div className={styles.siteText}>
            <span className={styles.domain}>{data.domain}</span>
            <span className={styles.siteSub}>Custom domain · SSL active · Last published Nov 22</span>
          </div>
          <Badge tone="success">● {data.status}</Badge>
        </div>
      </Card>

      <KpiGrid items={data.kpis} startDelayMs={200} />

      <SplitLayout
        aside={
          <>
            <Card className="u-slide u-delay-3">
              <CardHeader title="Weekly visitors" subtitle="Last 8 weeks" />
              <div className={styles.chart}>
                <BarChart
                  ariaLabel={`Weekly site visitors, peaking at ${peak.toLocaleString("en-US")}`}
                  max={peak * 1.1}
                  bars={data.visits.map((v, i) => ({
                    label: v.label,
                    value: v.value,
                    tip: `Week of ${v.label}: ${v.value.toLocaleString("en-US")} visitors`,
                    highlight: i === data.visits.length - 1,
                  }))}
                />
              </div>
            </Card>
            <Card className="u-slide u-delay-4">
              <CardHeader title="SEO health" subtitle={`${seoDone} of ${data.seo.length} checks passing`} />
              <ul className={styles.checks}>
                {data.seo.map((c) => (
                  <li key={c.label} className={cx(styles.check, !c.ok && styles.checkWarn)}>
                    <Icon name={c.ok ? "checkCircle" : "alert"} size={16} strokeWidth={2} />
                    {c.label}
                  </li>
                ))}
              </ul>
            </Card>
          </>
        }
      >
        <Card padding="xs" className="u-rise u-delay-3">
          <div className={styles.tableHead}>
            <CardHeader title="Pages" subtitle={`${data.pages.length} pages`} />
          </div>
          <Table minWidth={700}>
            <thead>
              <tr>
                <th>Page</th>
                <th>Type</th>
                <th>Status</th>
                <th>Visits (30d)</th>
                <th>Conversion</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {data.pages.map((p) => (
                <tr key={p.id} className={styles.row}>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.strong}>{p.title}</span>
                      <span className={styles.path}>{p.path}</span>
                    </span>
                  </td>
                  <td>
                    <Badge tone={kindTone[p.kind]} size="sm">
                      {p.kind}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant="tag" size="sm" tone={p.status === "Published" ? "success" : "neutral"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className={styles.num}>{p.visits ? p.visits.toLocaleString("en-US") : "—"}</td>
                  <td className={styles.num}>{p.conversion}</td>
                  <td className={styles.muted}>{p.updated}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </SplitLayout>
    </>
  );
}
