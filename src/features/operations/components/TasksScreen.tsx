import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getTasks } from "../api/get-operations";
import { TaskBoard } from "./TaskBoard";

/** Everyone's to-dos across clients, deals and campaigns. */
export async function TasksScreen() {
  const data = await getTasks();
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Planning", "Tasks"]}
        title="Tasks"
        description="Follow-ups, prep and admin across every client and deal, in one list or on a board."
        actions={
          <Button variant="primary" icon="plus" raised>
            New task
          </Button>
        }
      />
      <KpiGrid items={data.kpis} />
      <TaskBoard tasks={data.tasks} />
    </>
  );
}
