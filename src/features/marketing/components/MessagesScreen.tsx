import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getMessages } from "../api/get-marketing";
import { Inbox } from "./Inbox";

/** Two-way SMS and email conversations with leads and clients. */
export async function MessagesScreen() {
  const data = await getMessages();
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing & Automation", "SMS & Communications"]}
        title="SMS & Communications"
        description="One inbox for texts and emails with every lead and client. Replies are logged on the contact’s timeline."
        actions={
          <>
            <Button variant="glass" icon="megaphone">
              Send broadcast
            </Button>
            <Button variant="primary" icon="plus" raised>
              New message
            </Button>
          </>
        }
      />
      <KpiGrid items={data.kpis} />
      <Inbox conversations={data.conversations} />
    </>
  );
}
