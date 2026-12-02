import { PageHeader } from "@/components/layout/PageHeader";
import { getWorkspaceSettings } from "../api/get-administration";
import { WorkspaceSettings } from "./WorkspaceSettings";

/** Workspace-wide settings for the Champion admin portal. */
export async function WorkspaceSettingsScreen() {
  const data = await getWorkspaceSettings();
  return (
    <>
      <PageHeader breadcrumb={["Account", "Settings"]} title="Settings" description="Workspace details, branding for client portals, notifications, security and your plan." />
      <WorkspaceSettings {...data} />
    </>
  );
}
