import { OwnPortalLayout } from "@/features/clients";

// Client portal: the signed-in client's own portal. The nav checks the session
// inside its own Suspense boundary; each page checks access too.
export default function ClientLayout({ children }: LayoutProps<"/client">) {
  return <OwnPortalLayout>{children}</OwnPortalLayout>;
}
