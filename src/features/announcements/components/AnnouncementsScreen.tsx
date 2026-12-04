import { portalRoutes } from "@/config/routes";
import type { PortalScope } from "@/types/portal";
import { getAnnouncements } from "../api/get-announcements";
import { AnnouncementsAside } from "./AnnouncementsAside";
import { AnnouncementsFeed } from "./AnnouncementsFeed";

/** Client portal announcements. The feed is interactive; the sidebar stays server-rendered. */
export async function AnnouncementsScreen({ scope, isAdminView = false }: { scope: PortalScope; isAdminView?: boolean }) {
  const data = await getAnnouncements(scope.clientId);
  const paths = portalRoutes(scope.basePath);
  // Resolve app-created links against this portal (the client's own, or an admin's view of it).
  const announcements = data.announcements.map((a) =>
    a.link ? { ...a, ctaHref: a.link.postId ? `${paths[a.link.route]}?post=${encodeURIComponent(a.link.postId)}` : paths[a.link.route] } : a,
  );
  return (
    <AnnouncementsFeed
      announcements={announcements}
      canMarkRead={!isAdminView}
      aside={<AnnouncementsAside upcoming={data.upcoming} notificationEmail={data.notificationEmail} settingsHref={paths.settings} />}
    />
  );
}
