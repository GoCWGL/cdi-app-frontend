import { PageHeader } from "@/components/layout/PageHeader";
import { getClients } from "@/features/clients/api/get-clients";
import { getSocialPosts } from "../api/get-social-posts";
import { SocialPostsWorkspace } from "./SocialPostsWorkspace";

/** Admin: every client's social post cards. */
export async function SocialPostsScreen() {
  const [posts, clients] = await Promise.all([getSocialPosts(), getClients()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Social Posts"]}
        title="Social Posts"
        description="Plan each client’s social content as cards, send them for approval, and see what the client approved or wants changed."
      />
      <SocialPostsWorkspace posts={posts} clients={clients.map((c) => ({ value: c.id, label: c.businessName }))} />
    </>
  );
}

/** Admin: one client's posts, on their profile. */
export async function ClientSocialPostsTab({ clientId }: { clientId: string }) {
  const [posts, clients] = await Promise.all([getSocialPosts(), getClients()]);
  return (
    <SocialPostsWorkspace
      posts={posts.filter((p) => p.clientId === clientId)}
      clients={clients.map((c) => ({ value: c.id, label: c.businessName }))}
      clientId={clientId}
    />
  );
}
