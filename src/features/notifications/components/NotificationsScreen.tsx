import { PageHeader } from "@/components/layout/PageHeader";
import { getNotifications } from "../api/get-notifications";
import { NotificationInbox } from "./NotificationInbox";

/** The signed-in admin's notices: tasks assigned to them by teammates, newest first. */
export async function NotificationsScreen() {
  const inbox = await getNotifications();
  return (
    <>
      <PageHeader
        breadcrumb={["Overview", "Notifications"]}
        title="Notifications"
        description="Work your teammates hand to you shows up here, newest first."
      />
      <NotificationInbox inbox={inbox} />
    </>
  );
}
