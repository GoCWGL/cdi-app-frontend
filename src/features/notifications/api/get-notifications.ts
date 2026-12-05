import { serverGet, serverGetIfAllowed } from "@/lib/api/server";
import type { Inbox } from "../types";

/** The signed-in admin's notices, newest first. */
export async function getNotifications(): Promise<Inbox> {
  return serverGet<Inbox>("/notifications");
}

/** Unread notices for the sidebar badge; 0 if the CRM Server can't say. */
export async function getUnreadNotificationCount(): Promise<number> {
  const res = await serverGetIfAllowed<{ unread: number }>("/notifications/unread-count");
  return res?.unread ?? 0;
}
