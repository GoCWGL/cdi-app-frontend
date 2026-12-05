import { PageHeader } from "@/components/layout/PageHeader";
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
        description="A Super Admin has every feature. Each Admin uses only the features you assign to them on the Team page."
      />
      <RoleEditor {...data} />
    </>
  );
}
