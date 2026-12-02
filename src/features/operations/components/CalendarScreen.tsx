import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { getCalendar } from "../api/get-operations";
import { WeekCalendar } from "./WeekCalendar";

/** Sessions, calls and internal time for the week, plus public booking links. */
export async function CalendarScreen() {
  const data = await getCalendar();
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Calendar"]}
        title="Calendar"
        description="Coaching sessions, discovery calls and workshops. Clients book straight into your open slots."
        actions={
          <>
            <Button variant="glass" icon="link">
              Share booking link
            </Button>
            <Button variant="primary" icon="plus" raised>
              New event
            </Button>
          </>
        }
      />
      <WeekCalendar {...data} />
    </>
  );
}
