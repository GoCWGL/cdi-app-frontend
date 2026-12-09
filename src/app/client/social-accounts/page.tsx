import { redirect } from "next/navigation";
import { routes } from "@/config/routes";

/** Social accounts moved to Account › Integrations; old links land there. */
export default function Page() {
  redirect(routes.client.integrations);
}
