import { getUnreadNotificationCount } from "@/features/notifications";
import { getWorkspace } from "@/features/workspace";
import { can } from "@/lib/auth/access";
import { getSession } from "@/lib/auth/session";
import { getDashboard } from "../api/get-dashboard";
import { ActivityFeed } from "./ActivityFeed";
import { DashboardOverview } from "./DashboardOverview";
import { DashboardTopBar } from "./DashboardTopBar";
import { PipelineSnapshot } from "./PipelineSnapshot";
import { QuickActions } from "./QuickActions";
import { RevenueChart } from "./RevenueChart";
import { TaskList } from "./TaskList";
import { UpcomingSessions } from "./UpcomingSessions";
import styles from "./DashboardScreen.module.scss";

/** Admin CRM dashboard. Server Component: fetches data, composes widgets. */
export async function DashboardScreen() {
  const [data, workspace, session, unread] = await Promise.all([getDashboard(), getWorkspace(), getSession(), getUnreadNotificationCount()]);
  const canManageTasks = !!session && can(session, "tasks");

  return (
    <>
      <DashboardTopBar unread={unread} />
      <DashboardOverview
        dateLabel={data.dateLabel}
        firstName={session?.name.split(" ")[0] ?? "there"}
        workspaceName={workspace.name}
        kpis={data.kpis}
      />
      <section className={styles.primary}>
        <RevenueChart points={data.revenue} summary={data.revenueSummary} />
        <PipelineSnapshot pipeline={data.pipeline} />
      </section>
      <section className={styles.secondary}>
        <UpcomingSessions sessions={data.sessions} />
        <TaskList tasks={data.tasks} canManage={canManageTasks} unread={unread} />
        <ActivityFeed events={data.activity} />
      </section>
      <QuickActions actions={data.quickActions} />
    </>
  );
}
