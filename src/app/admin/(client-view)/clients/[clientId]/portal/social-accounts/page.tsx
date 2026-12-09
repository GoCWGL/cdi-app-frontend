import { redirect } from "next/navigation";
import { routes } from "@/config/routes";

/** Social accounts moved to Account › Integrations; old links land there. */
export default async function Page({ params }: PageProps<"/admin/clients/[clientId]/portal/social-accounts">) {
  redirect(routes.admin.clientPortal((await params).clientId).integrations);
}
