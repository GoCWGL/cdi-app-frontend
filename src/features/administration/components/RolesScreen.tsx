import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { getRoles } from "../api/get-administration";
import { RoleEditor } from "./RoleEditor";

/** What each role can see and change across the admin portal. */
export async function RolesScreen() {
  const data = await getRoles();
  return (
    <>
      <PageHeader
        breadcrumb={["Account", "Roles & Permissions"]}
        title="Roles & Permissions"
        description="Give each person only the access they need. Outreach managers, for example, can import leads but can’t see billing."
        actions={
          <Button variant="primary" icon="plus" raised>
            New role
          </Button>
        }
      />
      <RoleEditor {...data} />
    </>
  );
}
