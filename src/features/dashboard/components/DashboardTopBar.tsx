import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { NotificationButton } from "@/components/ui/NotificationButton";
import { SearchField } from "@/components/ui/SearchField";
import { SignOutButton } from "@/features/auth";
import styles from "./DashboardTopBar.module.scss";

export function DashboardTopBar() {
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
      <NotificationButton />
      <Button variant="primary" icon="plus" raised>
        New
      </Button>
      <SignOutButton variant="labeled" />
    </header>
  );
}
