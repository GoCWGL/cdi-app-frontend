// Server-only: shared by the client server actions. Not a "use server" file,
// so this helper isn't exposed as an action itself.
import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";

/** Refreshes every page that shows client details after a change. */
export function refreshClients(clientId?: string) {
  revalidatePath(routes.admin.clients);
  revalidatePath(routes.admin.clientProgress);
  // Package practice counts.
  revalidatePath(routes.admin.products);
  if (clientId) revalidatePath(routes.admin.clientProfile(clientId).overview, "layout");
  // Names and contacts shown in the portals.
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}
