import { PageHeader } from "@/components/layout/PageHeader";
import { getClients } from "@/features/clients/api/get-clients";
import { getSocialPosts } from "../api/get-social-posts";
import { SocialPostsWorkspace } from "./SocialPostsWorkspace";

/** Admin: every client's graphics, sent to the client for approval. */
export async function SocialPostsScreen() {
  const [posts, clients] = await Promise.all([getSocialPosts(), getClients()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Graphics Approval"]}
        title="Graphics Approval"
        description="Design each client’s graphics as cards, send them to the client for approval, and see what they approved or want changed."
      />
      <SocialPostsWorkspace posts={posts} clients={clients.map((c) => ({ value: c.id, label: c.businessName }))} />
    </>
  );
}

/** Admin: one client's graphics, on their profile. */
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
