import { PageHeader } from "@/components/layout/PageHeader";
import type { PortalAccess } from "@/features/clients";
import { getSocialAccounts, getSocialIntegrations } from "../api/get-social-media";
import { SocialAccountsManager } from "./SocialAccountsManager";

/**
 * Portal: Account › Integrations, the client's counterpart of the admin's
 * Integrations page. Connects the practice's social accounts Champion publishes to.
 */
export async function PortalIntegrationsScreen({ access }: { access: PortalAccess }) {
  const [accounts, platforms] = await Promise.all([getSocialAccounts(access.account.id), getSocialIntegrations()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Account", "Integrations"]}
        title="Integrations"
        description={
          access.isAdminView
            ? `Apps connected for ${access.account.businessName}. Connect a social account by signing in to it, or send the client here to do it themselves.`
            : "Connect your practice’s social accounts by signing in to them. Champion publishes your posts straight to the accounts you connect here."
        }
      />
      <SocialAccountsManager clientId={access.account.id} accounts={accounts} platforms={platforms} isAdminView={access.isAdminView} />
    </>
  );
}
