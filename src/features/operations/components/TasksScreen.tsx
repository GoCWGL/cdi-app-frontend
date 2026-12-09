import { PageHeader } from "@/components/layout/PageHeader";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { isSuperAdmin } from "@/lib/auth/access";
import { requireSession } from "@/lib/auth/session";
import { getTaskAssignees, getTasks } from "../api/get-operations";
import { NewTaskButton } from "./NewTaskButton";
import { TaskBoard } from "./TaskBoard";

/** Everyone's to-dos across clients, deals and campaigns. */
export async function TasksScreen() {
  const [data, assignees, session] = await Promise.all([getTasks(), getTaskAssignees(), requireSession("admin")]);
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Planning", "Tasks"]}
        title="Tasks"
        description="Follow-ups, prep and admin across every client and deal. Assign work to a teammate and they’re notified right away."
        actions={<NewTaskButton assignees={assignees} currentUserId={session.userId} />}
      />
      <KpiGrid items={data.kpis} />
      <TaskBoard
        tasks={data.tasks}
        assignees={assignees}
        currentUserId={session.userId}
        currentUserName={session.name}
        canModerate={isSuperAdmin(session)}
      />
    </>
  );
}
