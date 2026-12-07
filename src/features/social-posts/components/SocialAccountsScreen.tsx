import { PageHeader } from "@/components/layout/PageHeader";
import type { PortalAccess } from "@/features/clients";
import { getSocialAccounts, getSocialIntegrations } from "../api/get-social-media";
import { SocialAccountsManager } from "./SocialAccountsManager";

/** Portal: the client's connected social accounts, which Champion publishes to. */
export async function SocialAccountsScreen({ access }: { access: PortalAccess }) {
  const [accounts, platforms] = await Promise.all([getSocialAccounts(access.account.id), getSocialIntegrations()]);
  return (
    <>
      <PageHeader
        title="Social Accounts"
        description={
          access.isAdminView
            ? `The accounts Champion publishes to for ${access.account.businessName}. Connect one by signing in to it, or send the client here to do it themselves.`
            : "Sign in to your practice’s social accounts to connect them. Champion publishes your posts straight to the accounts you connect here."
        }
      />
      <SocialAccountsManager clientId={access.account.id} accounts={accounts} platforms={platforms} isAdminView={access.isAdminView} />
    </>
  );
}
