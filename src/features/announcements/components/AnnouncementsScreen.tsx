import { portalRoutes } from "@/config/routes";
import type { PortalScope } from "@/types/portal";
import { getAnnouncements } from "../api/get-announcements";
import { AnnouncementsAside } from "./AnnouncementsAside";
import { AnnouncementsFeed } from "./AnnouncementsFeed";

/** Client portal announcements. The feed is interactive; the sidebar stays server-rendered. */
export async function AnnouncementsScreen({ scope }: { scope: PortalScope }) {
  const data = await getAnnouncements(scope.clientId);
  return (
    <AnnouncementsFeed
      announcements={data.announcements}
      aside={<AnnouncementsAside upcoming={data.upcoming} notificationEmail={data.notificationEmail} settingsHref={portalRoutes(scope.basePath).settings} />}
    />
  );
}
