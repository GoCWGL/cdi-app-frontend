import { redirect } from "next/navigation";
import { routes } from "@/config/routes";

// proxy.ts sends signed-in users to their portal; everyone else signs in.
export default function HomePage() {
  redirect(routes.login);
}
