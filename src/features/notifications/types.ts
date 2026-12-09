export type NotificationKind = "task_assigned" | "automation";

/** An in-app notice for the signed-in admin, e.g. "Olivia assigned you a task". */
export type AppNotification = {
  id: string;
  kind: NotificationKind | string;
  title: string;
  body: string;
  /** The page it opens, e.g. "/admin/tasks". */
  link: string;
  actorName: string;
  subjectId: string | null;
  /** ISO timestamp. */
  createdAt: string;
  read: boolean;
};

export type Inbox = { items: AppNotification[]; unread: number };
