import { PageHeader } from "@/components/layout/PageHeader";
import { portalRoutes } from "@/config/routes";
import type { PortalScope } from "@/types/portal";
import { getSettings } from "../api/get-settings";
import { SettingsWorkspace } from "./SettingsWorkspace";

export async function SettingsScreen({ scope }: { scope: PortalScope }) {
  const data = await getSettings(scope.clientId);
  return (
    <>
      <PageHeader title="Settings" description="Manage your business details, notifications and connected accounts." />
      <SettingsWorkspace {...data} profileHref={portalRoutes(scope.basePath).profile} socialAccountsHref={portalRoutes(scope.basePath).socialAccounts} />
    </>
  );
}
