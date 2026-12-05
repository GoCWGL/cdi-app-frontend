import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { NotificationButton } from "@/components/ui/NotificationButton";
import { SearchField } from "@/components/ui/SearchField";
import { routes } from "@/config/routes";
import styles from "./DashboardTopBar.module.scss";

export function DashboardTopBar({ unread = 0 }: { unread?: number }) {
  return (
    <header className={`${styles.bar} u-rise`}>
      <SearchField
        id="global-search"
        label="Search the CRM"
        placeholder="Search contacts, deals, invoices…"
        shortcut="⌘K"
        className={styles.search}
      />
      <span className={styles.spacer} />
      <Badge tone="warning" className={styles.sample}>
        Sample data
      </Badge>
      <NotificationButton hasUnread={unread > 0} href={routes.admin.notifications} />
      <Button variant="primary" icon="plus" raised>
        New
      </Button>
    </header>
  );
}
