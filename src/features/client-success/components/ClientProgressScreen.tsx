import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Dot } from "@/components/ui/Dot";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { Timeline } from "@/components/ui/Timeline";
import { getClients } from "@/features/clients";
import { importLeads } from "@/features/leads";
import { getClientProgress } from "../api/get-client-success";
import { ProgressWorkspace } from "./ProgressWorkspace";
import styles from "./ClientProgressScreen.module.scss";

type ClientProgressScreenProps = {
  /** From ?import=: "1" opens the import panel, a client id also preselects that client. */
  importFor?: string;
};

/** Monthly outreach results per practice, plus importing leads into a client's portal. */
export async function ClientProgressScreen({ importFor }: ClientProgressScreenProps) {
  const [data, clients] = await Promise.all([getClientProgress(), getClients()]);
  const clientOptions = clients.map((c) => ({ id: c.id, name: c.businessName }));
  const initialImport = importFor === undefined ? null : clientOptions.some((c) => c.id === importFor) ? importFor : "";

  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Client Progress"]}
        title="Client Progress"
        eyebrow={data.monthLabel}
        description="Community events, referral partners, marketing assets and the leads they produce for each practice."
      />

      <KpiGrid items={data.kpis} />

      <SplitLayout
        aside={
          <>
            <Card className="u-slide u-delay-3">
              <CardHeader title="Upcoming community events" subtitle="Where we represent your clients" />
              <ul className={styles.events}>
                {data.events.map((e) => (
                  <li key={e.id} className={styles.event}>
                    <span className={styles.eventDate}>
                      <span className={styles.eventMonth}>{e.date.split(" ")[0]}</span>
                      <span className={styles.eventDay}>{e.date.split(" ")[1]}</span>
                    </span>
                    <span className={styles.eventText}>
                      <span className={styles.eventTitle}>{e.title}</span>
                      <span className={styles.eventSub}>
                        <Dot tone={e.tone} /> {e.practice} · {e.host}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="u-slide u-delay-4">
              <CardHeader title="Wins & growth opportunities" />
              <div className={styles.timeline}>
                <Timeline
                  items={data.milestones.map((m) => ({
                    id: m.id,
                    tone: m.tone,
                    meta: m.when,
                    content: (
                      <>
                        <strong>{m.client}</strong> {m.title}
                      </>
                    ),
                  }))}
                />
              </div>
            </Card>
          </>
        }
      >
        <ProgressWorkspace rows={data.clients} clients={clientOptions} initialImport={initialImport} onImport={importLeads} />
      </SplitLayout>
    </>
  );
}
